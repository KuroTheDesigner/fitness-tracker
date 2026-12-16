package com.oshiogwe.fitnesstracker;

import android.app.*;
import android.content.Intent;
import android.graphics.*;
import android.media.*;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.*;

// Counts down a rest, then alerts. It runs as a silent media player for two reasons:
// Tecno freezes other apps you leave, alarms included, and its island shows media players.
// The "album art" is the seconds left.
public class RestTimer extends Service {
    private static final int COUNTDOWN = 1, OVER = 2, RATE = 8000;
    static Runnable skipped = () -> {};
    private final Handler handler = new Handler(Looper.getMainLooper());
    private NotificationManager notifications;
    private MediaSession session;
    private AudioTrack silence;
    private PowerManager.WakeLock awake;

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public void onCreate() {
        notifications = getSystemService(NotificationManager.class);
        notifications.createNotificationChannel(
            new NotificationChannel("resting", "Rest countdown", NotificationManager.IMPORTANCE_LOW));
        NotificationChannel over = new NotificationChannel("rest", "Rest over", NotificationManager.IMPORTANCE_HIGH);
        over.enableVibration(true);
        notifications.createNotificationChannel(over);

        session = new MediaSession(this, "rest");
        session.setSessionActivity(open());
        session.setCallback(new MediaSession.Callback() {
            @Override public void onSkipToNext() {
                skipped.run();
                stopSelf();
            }
            // The island always shows a pause button.
            @Override public void onPause() { onSkipToNext(); }
        });
        // No audio focus is asked for, so your music keeps playing.
        silence = new AudioTrack.Builder()
            .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).build())
            .setAudioFormat(new AudioFormat.Builder().setSampleRate(RATE)
                .setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
            .setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(RATE * 2).build();
        silence.write(new short[RATE], 0, RATE);
        silence.setLoopPoints(0, RATE, -1);

        awake = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "volte:rest");
        awake.setReferenceCounted(false);
    }

    @Override public int onStartCommand(Intent intent, int flags, int id) {
        long until = intent.getLongExtra("until", 0);
        long left = Math.max(0, until - System.currentTimeMillis());
        session.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_SKIP_TO_NEXT)
            .setState(PlaybackState.STATE_PLAYING, 0, 1).build());
        session.setActive(true);
        startForeground(COUNTDOWN, resting());
        notifications.cancel(OVER);
        silence.play();
        awake.acquire(left + 5000);
        handler.removeCallbacksAndMessages(null);
        tick(until, left);
        return START_NOT_STICKY;
    }

    private void tick(long until, long total) {
        long left = until - System.currentTimeMillis();
        if (left <= 0) {
            notifications.notify(OVER, show("rest").setContentTitle("Rest over")
                .setContentText("Start your next set.").setAutoCancel(true).build());
            stopSelf();
            return;
        }
        long seconds = (left + 999) / 1000;
        session.setMetadata(new MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_TITLE, "Rest " + seconds / 60 + String.format(":%02d", seconds % 60))
            .putString(MediaMetadata.METADATA_KEY_ARTIST, "Volte")
            .putLong(MediaMetadata.METADATA_KEY_DURATION, (total + 999) / 1000 * 1000)
            .putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, dial(seconds, (float) left / total)).build());
        // The island reads the new picture only when the notification changes.
        notifications.notify(COUNTDOWN, resting());
        handler.postDelayed(() -> tick(until, total), (left - 1) % 1000 + 1);
    }

    private static Bitmap dial(long seconds, float part) {
        Bitmap bitmap = Bitmap.createBitmap(192, 192, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        canvas.drawColor(0xFF090B0C);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(18);
        paint.setColor(0xFF1F2A24);
        canvas.drawCircle(96, 96, 82, paint);
        paint.setColor(0xFF00FF66);
        canvas.drawArc(14, 14, 178, 178, -90, 360 * part, false, paint);
        paint.setStyle(Paint.Style.FILL);
        paint.setColor(Color.WHITE);
        paint.setTypeface(Typeface.DEFAULT_BOLD);
        paint.setTextAlign(Paint.Align.CENTER);
        paint.setTextSize(seconds > 99 ? 70 : 92);
        canvas.drawText(String.valueOf(seconds), 96, 96 - (paint.ascent() + paint.descent()) / 2, paint);
        return bitmap;
    }

    @Override public void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        silence.release();
        session.release();
        awake.release();
    }

    private Notification resting() {
        return show("resting").setContentTitle("Resting").setOngoing(true)
            .setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken())).build();
    }

    private PendingIntent open() {
        return PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
    }

    private Notification.Builder show(String channel) {
        return new Notification.Builder(this, channel).setSmallIcon(R.drawable.ic_weight).setContentIntent(open());
    }
}
