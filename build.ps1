$ErrorActionPreference='Stop'
$b="$env:ANDROID_HOME\build-tools\34.0.0"
$jar="$env:ANDROID_HOME\platforms\android-30\android.jar"
$tmp=New-Item -ItemType Directory (Join-Path $env:TEMP "Tide-$(New-Guid)")
$key="$HOME\.android\tide-redi.jks"
if(!(Test-Path $key)){keytool -genkeypair -keystore $key -storepass android -keypass android -alias tide -keyalg RSA -dname CN=TideLocal -validity 3650}
Copy-Item Tide.java,Tracker.java,assets,res,AndroidManifest.xml $tmp -Recurse
Push-Location $tmp
try {
 & "$b\aapt.exe" package -f -m -M AndroidManifest.xml -I $jar -S res -J .
 javac -encoding UTF-8 -source 8 -target 8 -classpath $jar Tide.java Tracker.java local\tide\redi\R.java
 if($LASTEXITCODE){throw 'javac'}
 & "$b\d8.bat" --lib $jar --min-api 26 (Get-ChildItem *.class -Name)
 if($LASTEXITCODE){throw 'dex'}
 & "$b\aapt.exe" package -f -M AndroidManifest.xml -I $jar -S res -A assets -F raw.apk
 if($LASTEXITCODE){throw 'pack'}
 & "$b\aapt.exe" add raw.apk classes.dex
 & "$b\zipalign.exe" 4 raw.apk Tide.apk
 & "$b\apksigner.bat" sign --ks $key --ks-pass pass:android Tide.apk
 if($LASTEXITCODE){throw 'sign'}
}finally{Pop-Location}
Copy-Item "$tmp\Tide.apk" . -Force
