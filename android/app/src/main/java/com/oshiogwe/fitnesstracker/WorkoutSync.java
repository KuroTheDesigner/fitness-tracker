package com.oshiogwe.fitnesstracker;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import androidx.biometric.BiometricManager.Authenticators;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.work.*;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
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
        return debug(context) ? "https://fine-mink-251.convex.cloud" : "https://warmhearted-hummingbird-551.convex.cloud";
    }

    // Accepts a fingerprint or face, or the phone's own PIN when those fail.
    @PluginMethod public void unlock(PluginCall call) {
        getActivity().runOnUiThread(() -> new BiometricPrompt(getActivity(),
            ContextCompat.getMainExecutor(getContext()), new BiometricPrompt.AuthenticationCallback() {
                @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                    call.resolve();
                }
                @Override public void onAuthenticationError(int code, CharSequence message) {
                    call.reject(message.toString());
                }
            }).authenticate(new BiometricPrompt.PromptInfo.Builder()
                .setTitle("Unlock Vigor")
                .setAllowedAuthenticators(Authenticators.BIOMETRIC_WEAK | Authenticators.DEVICE_CREDENTIAL)
                .build()));
    }

    @PluginMethod public void google(PluginCall call) {
        GetCredentialRequest request = new GetCredentialRequest.Builder()
            .addCredentialOption(new GetSignInWithGoogleOption.Builder(call.getString("clientId")).build()).build();
        CredentialManager.create(getContext()).getCredentialAsync(getActivity(), request, null,
            ContextCompat.getMainExecutor(getContext()),
            new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                @Override public void onResult(GetCredentialResponse result) {
                    call.resolve(new JSObject().put("token",
                        GoogleIdTokenCredential.createFrom(result.getCredential().getData()).getIdToken()));
                }
                @Override public void onError(GetCredentialException error) {
                    call.reject(error.getMessage());
                }
            });
    }

    @Override public void load() {
        RestTimer.skipped = () -> notifyListeners("restSkipped", new JSObject());
    }

    // Starts the rest countdown, or stops it when the time has passed.
    @PluginMethod public void rest(PluginCall call) {
        if (call.getLong("until", 0L) <= System.currentTimeMillis()) {
            getContext().stopService(new Intent(getContext(), RestTimer.class));
            call.resolve();
        } else if (android.os.Build.VERSION.SDK_INT >= 33 && getPermissionState("alerts") != PermissionState.GRANTED) {
            requestPermissionForAlias("alerts", call, "startRest");
        } else startRest(call);
    }

    @PermissionCallback private void startRest(PluginCall call) {
        try {
            getContext().startService(new Intent(getContext(), RestTimer.class).putExtra("until", call.getLong("until")));
            call.resolve();
        } catch (IllegalStateException left) {
            call.reject("Open Vigor to start a rest.");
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
                    if (!"saved".equals(reply.getJSONObject("value").optString("status"))) return Result.failure();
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
