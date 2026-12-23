package com.salazakikatoliki.oraetlabora;

import android.Manifest;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

/** Shares the verse picture, or saves it to the phone's gallery. */
@CapacitorPlugin(
    name = "VerseImage",
    // Needed only on Android 9 and older; newer phones save pictures without it
    permissions = @Permission(strings = { Manifest.permission.WRITE_EXTERNAL_STORAGE }, alias = "storage")
)
public class VerseImagePlugin extends Plugin {

    private static final String ALBUM = "Sala za Kikatoliki";

    @PluginMethod
    public void share(PluginCall call) {
        try {
            File folder = new File(getContext().getCacheDir(), "shared");
            if (!folder.exists() && !folder.mkdirs()) throw new IOException("No folder for the picture");
            File file = new File(folder, "mstari-wa-leo.png");
            try (OutputStream out = new FileOutputStream(file)) {
                out.write(picture(call));
            }

            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("image/png");
            send.putExtra(Intent.EXTRA_STREAM, uri);
            send.setClipData(ClipData.newRawUri(null, uri));
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(Intent.createChooser(send, call.getString("title", ALBUM)));
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not share the picture", e);
        }
    }

    @PluginMethod
    public void save(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q && getPermissionState("storage") != PermissionState.GRANTED) {
            requestPermissionForAlias("storage", call, "storagePermission");
            return;
        }
        store(call);
    }

    @PermissionCallback
    private void storagePermission(PluginCall call) {
        if (getPermissionState("storage") == PermissionState.GRANTED) store(call);
        else call.reject("Permission to save was not given", "DENIED");
    }

    private void store(PluginCall call) {
        try {
            byte[] data = picture(call);
            String name = "mstari-wa-leo-" + System.currentTimeMillis() + ".png";
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) storeInGallery(data, name);
            else storeInPictures(data, name);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not save the picture", e);
        }
    }

    private void storeInGallery(byte[] data, String name) throws IOException {
        ContentResolver resolver = getContext().getContentResolver();
        ContentValues values = new ContentValues();
        values.put(MediaStore.Images.Media.DISPLAY_NAME, name);
        values.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
        values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/" + ALBUM);
        values.put(MediaStore.Images.Media.IS_PENDING, 1);
        Uri uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
        if (uri == null) throw new IOException("The gallery did not accept the picture");

        try (OutputStream out = resolver.openOutputStream(uri)) {
            if (out == null) throw new IOException("The gallery did not open the picture");
            out.write(data);
        } catch (IOException e) {
            resolver.delete(uri, null, null);
            throw e;
        }
        values.clear();
        values.put(MediaStore.Images.Media.IS_PENDING, 0);
        resolver.update(uri, values, null, null);
    }

    private void storeInPictures(byte[] data, String name) throws IOException {
        File folder = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES), ALBUM);
        if (!folder.exists() && !folder.mkdirs()) throw new IOException("No folder for the picture");
        File file = new File(folder, name);
        try (OutputStream out = new FileOutputStream(file)) {
            out.write(data);
        }
        MediaScannerConnection.scanFile(getContext(), new String[] { file.getPath() }, new String[] { "image/png" }, null);
    }

    private byte[] picture(PluginCall call) throws IOException {
        String data = call.getString("data");
        if (data == null || data.isEmpty()) throw new IOException("No picture was given");
        return Base64.decode(data, Base64.DEFAULT);
    }
}
