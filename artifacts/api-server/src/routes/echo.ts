import path from "path";
import fs from "fs";
import { Router, type IRouter } from "express";

const router: IRouter = Router();

const APK_PATH = path.join(process.cwd(), "static", "apprelease.apk");
const APK_DOWNLOAD_URL = "/echo-android-latest.apk";

router.get("/echo/android-latest-version", (_req, res) => {
  res.json({
    versionCode: 53,
    versionName: "1.7.0",
    downloadUrl: APK_DOWNLOAD_URL,
    releaseNotes: "Stability improvements and connection reliability fixes",
  });
});

router.get("/echo/geo", (req, res) => {
  const country =
    (req.headers["cf-ipcountry"] as string | undefined) ||
    (req.headers["x-country-code"] as string | undefined) ||
    "";
  res.json({ country: country.toUpperCase() });
});

router.get("/echo/download/apk", (req, res) => {
  if (!fs.existsSync(APK_PATH)) {
    res.status(404).json({ error: "APK not yet uploaded" });
    return;
  }
  const stat = fs.statSync(APK_PATH);
  res.setHeader("Content-Type", "application/vnd.android.package-archive");
  res.setHeader("Content-Disposition", 'attachment; filename="suply-echo-latest.apk"');
  res.setHeader("Content-Length", stat.size);
  res.setHeader("Cache-Control", "public, max-age=3600");
  fs.createReadStream(APK_PATH).pipe(res);
});

export default router;
