package com.oshiogwe.fitnesstracker;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import androidx.biometric.BiometricManager.Authenticators;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.credentials.*;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.work.*;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import org.json.JSONObject;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;

@CapacitorPlugin(name = "WorkoutSync", permissions =
    @Permission(alias = "alerts", strings = { Manifest.permission.POST_NOTIFICATIONS }))
public class WorkoutSync extends Plugin {
    private static SharedPreferences queue(Context context) {
        return context.getSharedPreferences("workouts", Context.MODE_PRIVATE);
    }

    private static boolean debug(Context context) {
        return (context.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
    }

    @PluginMethod public void configuration(PluginCall call) {
        call.resolve(new JSObject().put("debug", debug(getContext())).put("url", endpoint(getContext())));
    }

    private static String endpoint(Context context) {
        return "https://" + context.getString(R.string.convex) + ".convex.cloud";
    }

    // Accepts a fingerprint or face, or the phone's own PIN when those fail.
    @PluginMethod public void unlock(PluginCall call) {
        String title = call.getString("title", "Unlock Volte");
        getActivity().runOnUiThread(() -> new BiometricPrompt(getActivity(),
            ContextCompat.getMainExecutor(getContext()), new BiometricPrompt.AuthenticationCallback() {
                @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                    call.resolve();
                }
                @Override public void onAuthenticationError(int code, CharSequence message) {
                    call.reject(message.toString());
                }
            }).authenticate(new BiometricPrompt.PromptInfo.Builder()
                .setTitle(title)
                .setAllowedAuthenticators(Authenticators.BIOMETRIC_WEAK | Authenticators.DEVICE_CREDENTIAL)
                .build()));
    }

    // The explicit Google button requests a fresh choice, including accounts not previously used here.
    @PluginMethod public void google(PluginCall call) {
        GetCredentialRequest request = new GetCredentialRequest.Builder()
            .addCredentialOption(new GetSignInWithGoogleOption.Builder(
                getContext().getString(R.string.google_web_client_id)).build())
            .build();
        getActivity().runOnUiThread(() -> CredentialManager.create(getContext()).getCredentialAsync(
            getActivity(), request, null, ContextCompat.getMainExecutor(getContext()),
            new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                @Override public void onResult(GetCredentialResponse result) {
                    Credential credential = result.getCredential();
                    if (!GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(credential.getType())) {
                        call.reject("Unexpected credential.");
                        return;
                    }
                    GoogleIdTokenCredential google;
                    try {
                        google = GoogleIdTokenCredential.createFrom(credential.getData());
                    } catch (Exception invalid) { // Kotlin's parsing exception isn't declared to Java.
                        call.reject("Invalid Google credential.");
                        return;
                    }
                    call.resolve(new JSObject().put("idToken", google.getIdToken()));
                }

                @Override public void onError(GetCredentialException error) {
                    if (error instanceof GetCredentialCancellationException) call.resolve(new JSObject());
                    else call.reject("Google sign-in failed.");
                }
            }));
    }

    @PluginMethod public void clearGoogle(PluginCall call) {
        CredentialManager.create(getContext()).clearCredentialStateAsync(new ClearCredentialStateRequest(),
            null, ContextCompat.getMainExecutor(getContext()),
            new CredentialManagerCallback<Void, ClearCredentialException>() {
                @Override public void onResult(Void result) { call.resolve(); }
                @Override public void onError(ClearCredentialException error) { call.reject("Could not clear Google sign-in."); }
            });
    }

    @Override public void load() {
        RestTimer.changed = () -> notifyListeners("restChanged", timerState());
    }

    private JSObject timerState() {
        SharedPreferences prefs = getContext().getSharedPreferences("rest", Context.MODE_PRIVATE);
        return new JSObject().put("id", prefs.getString("id", ""))
            .put("until", prefs.getLong("until", 0)).put("paused", prefs.getLong("paused", 0));
    }

    // On a cold start the island may have changed the timer while the WebView was gone.
    @PluginMethod public void rest(PluginCall call) {
        String id = call.getString("id", "");
        JSObject state = timerState();
        if (!id.isEmpty() && id.equals(state.getString("id"))) {
            call.getData().put("until", state.optLong("until", 0L)).put("paused", state.optLong("paused", 0L));
        }
        if (call.getData().optLong("paused", 0L) == 0 && call.getData().optLong("until", 0L) <= System.currentTimeMillis()) {
            getContext().stopService(new Intent(getContext(), RestTimer.class));
            call.resolve(state);
        } else if (android.os.Build.VERSION.SDK_INT >= 33 && getPermissionState("alerts") != PermissionState.GRANTED) {
            requestPermissionForAlias("alerts", call, "startRest");
        } else startRest(call);
    }

    @PermissionCallback private void startRest(PluginCall call) {
        try {
            getContext().startService(new Intent(getContext(), RestTimer.class)
                .putExtra("id", call.getString("id", "")).putExtra("until", call.getData().optLong("until", 0L))
                .putExtra("paused", call.getData().optLong("paused", 0L)).putExtra("total", call.getData().optLong("total", 0L)));
            call.resolve();
        } catch (IllegalStateException left) {
            call.reject("Open Volte to start a rest.");
        }
    }

    @PluginMethod public void enqueue(PluginCall call) {
        JSObject args = call.getObject("args");
        String key = args.getString("owner") + "." + args.getString("clientId");
        if (!queue(getContext()).edit().putString(key, args.toString()).commit()) {
            call.reject("Cannot store workout. Check free space.");
            return;
        }
        Constraints constraints = new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
        OneTimeWorkRequest work = new OneTimeWorkRequest.Builder(Upload.class)
            .setConstraints(constraints)
            .setInputData(new Data.Builder().putString("key", key).build())
            .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 15, TimeUnit.SECONDS).build();
        WorkManager.getInstance(getContext()).enqueueUniqueWork(key, ExistingWorkPolicy.KEEP, work);
        call.resolve();
    }

    public static class Upload extends Worker {
        public Upload(Context context, WorkerParameters params) { super(context, params); }

        @Override public Result doWork() {
            Context context = getApplicationContext();
            String key = getInputData().getString("key");
            SharedPreferences prefs = queue(context);
            String value = prefs.getString(key, null);
            if (value == null) return Result.success();
            HttpURLConnection connection = null;
            try {
                JSONObject request = new JSONObject().put("path", "mobile:upload")
                    .put("args", new JSONObject(value)).put("format", "json");
                connection = (HttpURLConnection) new URL(endpoint(context) + "/api/mutation").openConnection();
                connection.setConnectTimeout(15000);
                connection.setReadTimeout(20000);
                connection.setInstanceFollowRedirects(false);
                connection.setRequestMethod("POST");
                connection.setRequestProperty("Content-Type", "application/json");
                connection.setDoOutput(true);
                try (var output = connection.getOutputStream()) {
                    output.write(request.toString().getBytes(StandardCharsets.UTF_8));
                }
                if (connection.getResponseCode() != 200) return Result.retry();
                try (var stream = connection.getInputStream();
                     var reader = new java.io.BufferedReader(new java.io.InputStreamReader(stream, StandardCharsets.UTF_8))) {
                    StringBuilder text = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) text.append(line);
                    JSONObject reply = new JSONObject(text.toString());
                    if (!"success".equals(reply.optString("status"))) return Result.retry();
                    // The WebView retains conflicted sets for review on its next snapshot.
                    String status = reply.getJSONObject("value").optString("status");
                    if (!"saved".equals(status) && !"conflict".equals(status)) return Result.failure();
                }
                prefs.edit().remove(key).commit();
                return Result.success();
            } catch (Exception ignored) {
                return Result.retry();
            } finally {
                if (connection != null) connection.disconnect();
            }
        }
    }
}
