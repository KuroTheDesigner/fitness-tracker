package com.oshiogwe.fitnesstracker;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(WorkoutSync.class);
        super.onCreate(state);
    }
}
