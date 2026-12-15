package com.oshiogwe.fitnesstracker;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import androidx.work.*;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;

@CapacitorPlugin(name = "WorkoutSync")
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
