package local.tide.redi;
import android.app.Activity;
import android.os.*;
import android.view.*;
import android.graphics.*;
import android.hardware.Camera;
import android.webkit.*;
import android.util.Log;
import java.util.*;
import android.content.pm.PackageManager;

public class Tide extends Activity implements Camera.PreviewCallback {
 static final int SCENES=10;
 int scene;
 WebView web; Camera cam; SurfaceTexture tex;
 boolean visible,loaded,asked;
 long start,last,fire;int px=-1,py=-1;
 int state,frames;
 final float[] screen={120,100,1160,100,120,620,1160,620};
 final float[] target={124,300,839,314,650,626,1102,616};
 float[] centers;
 float[] ref=new float[4];
 int[] count=new int[4];
 Handler timer=new Handler();
 void log(String s){Log.i("TideRedi",s);}
 void js(String s){web.evaluateJavascript(s,null);}
 public void onCreate(Bundle b){
  super.onCreate(b);
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  web=new WebView(this);web.setBackgroundColor(Color.BLACK);
  web.getSettings().setJavaScriptEnabled(true);
  web.getSettings().setBlockNetworkLoads(true);
  web.setWebChromeClient(new WebChromeClient(){
   public boolean onConsoleMessage(ConsoleMessage m){log(m.lineNumber()+":"+m.message());return true;}
  });
  web.setWebViewClient(new WebViewClient(){
   public void onPageFinished(WebView v,String url){loaded=true;scene=getPreferences(0).getInt("scene",0);js("choose("+scene+")");begin();}
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
  });
  setContentView(web);
  trail=new Trail();addContentView(trail,new ViewGroup.LayoutParams(-1,-1));
  web.loadUrl("file:///android_asset/tide.html");
 }
 public void onResume(){super.onResume();visible=true;web.onResume();music();begin();}
 public void onPause(){visible=false;if(player!=null){player.release();player=null;} close();web.onPause();super.onPause();}
 public void onDestroy(){web.destroy();super.onDestroy();}
 void close(){
  timer.removeCallbacksAndMessages(null);
  if(cam!=null){cam.setPreviewCallbackWithBuffer(null);cam.release();cam=null;}
  if(tex!=null){tex.release();tex=null;}
 }
 void demo(String msg){close();state=3;js("test=-1;play('"+msg+"   ·   左右换景，上键试玩   确定键重试')");log(msg);}
 void begin(){
  if(!loaded||!visible||cam!=null)return;
  if(checkSelfPermission("android.permission.CAMERA")!=PackageManager.PERMISSION_GRANTED){
   if(!asked){asked=true;requestPermissions(new String[]{"android.permission.CAMERA"},1);}
   else demo("未获得相机权限");return;
  }
  try{
   cam=Camera.open(0);tex=new SurfaceTexture(false);cam.setPreviewTexture(tex);
   Camera.Parameters p=cam.getParameters();p.setPreviewSize(320,240);p.setPreviewFormat(17);int[] pick=null;
   for(int[] f:p.getSupportedPreviewFpsRange()){log("fps "+Arrays.toString(f));if(f[1]==30000&&(pick==null||f[0]>pick[0]))pick=f;}
   if(pick!=null)p.setPreviewFpsRange(pick[0],pick[1]);
   cam.setParameters(p);
   cam.setPreviewCallbackWithBuffer(this);
   for(int i=0;i<2;i++)cam.addCallbackBuffer(new byte[320*240*3/2]);
   cam.startPreview();calibrate();
  }catch(Exception e){log(e.toString());demo("摄像头不可用");}
 }
 void calibrate(){
  timer.removeCallbacksAndMessages(null);
  zone=-1;trail.invalidate();js("mode='markers';test=-1");state=0;start=SystemClock.elapsedRealtime();last=0;frames=0;
  Arrays.fill(ref,0);Arrays.fill(count,0);
  timer.postDelayed(()->{if(state<2)demo("定位失败，请移开遮挡");},12500);
 }
 public boolean dispatchKeyEvent(KeyEvent e){
  int k=e.getKeyCode();
  if((k>=19&&k<=23)||k==66||k==82||k==85){
   if(e.getAction()==KeyEvent.ACTION_DOWN)onKeyDown(k,e);
   return true;
  }
  return super.dispatchKeyEvent(e);
 }
 public boolean onKeyDown(int k,KeyEvent e){
  if(k==4){finish();return true;}
  if(e.getRepeatCount()>0)return true;
  if(k==23||k==66){if(cam!=null)calibrate();else{asked=false;begin();}return true;}
  if(k==21||k==22||k==19||k==20){
   if(!loaded||state<2)return true;
   if(k==19){js("tryScene()");return true;}
   scene=(scene+(k==21?SCENES-1:k==22?1:0))%SCENES;
   getPreferences(0).edit().putInt("scene",scene).apply();
   js("choose("+scene+")");return true;
  }
  if(k==82||k==85){getPreferences(0).edit().putBoolean("mute",!getPreferences(0).getBoolean("mute",false)).apply();music();js("hint='"+(player!=null&&player.isPlaying()?"配乐开启":"配乐关闭")+"';hintUntil=performance.now()+2000");return true;}
  return super.onKeyDown(k,e);
 }
 android.media.MediaPlayer player;
 void music(){
  try{
   if(getPreferences(0).getBoolean("mute",false)){if(player!=null)player.pause();return;}
   if(player==null){
    player=android.media.MediaPlayer.create(this,R.raw.tide);
    player.setLooping(true);player.setVolume(.37f,.37f);
   }
   player.start();log("music "+player.getDuration());
  }catch(Exception ex){log("audio "+ex);}
 }
 Trail trail;
 class Trail extends View{
  Paint p=new Paint(1);float[] xs=new float[12],ys=new float[12];long[] times=new long[12];int next;
  Trail(){super(Tide.this);}
  void point(int x,int y,long time){xs[next]=x;ys[next]=y;times[next]=time;next=(next+1)%12;invalidate();}
  protected void onDraw(Canvas c){
   long now=SystemClock.elapsedRealtime();boolean active=false;
   c.scale(getWidth()/1280f,getHeight()/720f);
   for(int j=0;j<12;j++){
    int i=(next+j)%12;long age=now-times[i];if(age>350)continue;active=true;
    float k=1-age/350f;
    p.setStyle(Paint.Style.FILL);p.setColor(0xff84ffec);p.setAlpha((int)(180*k));
    c.drawCircle(xs[i],ys[i],k*9,p);
    if(j==11){
     p.setColor(0xfffff8c7);p.setAlpha((int)(255*k));p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(3);
     c.drawCircle(xs[i],ys[i],16+age*.075f,p);
    }
   }
   if(zone>=0){p.setColor(Color.BLACK);p.setStyle(Paint.Style.FILL);c.drawCircle(120+zone%3*520,105+zone/3*255,49,p);}
   if(active)postInvalidateOnAnimation();
  }
 }
 Tracker track=new Tracker();Matrix matrix=new Matrix();
 int test=-1;long sent,prev,scans,processing,hits;int zone=-1;
 void selfTest(){
  for(int i=0;i<9;i++){final int j=i;
   timer.postDelayed(()->{test=j;sent=SystemClock.elapsedRealtime();zone=j;trail.invalidate();},i*1250);
   timer.postDelayed(()->{zone=-1;trail.invalidate();test=-1;},i*1250+820);
  }
 }
 // Locate the four corner beacons and verify the independent center beacon.
 boolean[] mask=new boolean[640*360];int[] q=new int[640*360];
 boolean locate(byte[] y,int threshold){
  for(int j=0,k=0;j<720;j+=2)for(int i=0;i<1280;i+=2)mask[k++]=(y[(j/3)*320+i/4]&255)>threshold;
  ArrayList<float[]> points=new ArrayList<>();
  for(int k=0;k<mask.length;k++)if(mask[k]){
   int n=1,sx=0,sy=0,l=640,r=0,t=360,b=0;q[0]=k;mask[k]=false;
   for(int a=0;a<n;a++){
    int z=q[a],u=z%640,v=z/640;sx+=u;sy+=v;
    l=Math.min(u,l);r=Math.max(u,r);t=Math.min(v,t);b=Math.max(v,b);
    if(u>0&&mask[z-1]){mask[z-1]=false;q[n++]=z-1;}
    if(u<639&&mask[z+1]){mask[z+1]=false;q[n++]=z+1;}
    if(v>0&&mask[z-640]){mask[z-640]=false;q[n++]=z-640;}
    if(v<359&&mask[z+640]){mask[z+640]=false;q[n++]=z+640;}
   }
   if(n>40&&n<2500&&n>.50*(r-l+1)*(b-t+1)&&r-l<2*(b-t)&&b-t<2*(r-l))
    points.add(new float[]{2f*sx/n,2f*sy/n,n});
  }
  if(frames++%8==0){String s="dots ";for(float[] a:points)s+=Arrays.toString(a);log(s);}
  float best=14; Matrix m=new Matrix();float[] dst=new float[8],mid=new float[2];
  if(points.size()>24)return false;
  for(float[] a:points)for(float[] b:points){
   float w=b[0]-a[0]; if(w<240||Math.abs(b[1]-a[1])>.4*w)continue;
   for(float[] c:points)for(float[] d:points){
    if(c[1]-a[1]<w*.28||d[1]-b[1]<w*.25||Math.abs(c[0]-a[0])>.28*w||Math.abs(d[0]-b[0])>.28*w)continue;
    if(Math.abs(c[1]-d[1])>.4*w||Math.abs(d[0]-c[0]-w)>.4*w)continue;
    int h=0;for(float[] p:new float[][]{a,b,c,d}){dst[h++]=p[0];dst[h++]=p[1];}
    if(!m.setPolyToPoly(screen,0,dst,0,4))continue;
    mid[0]=640;mid[1]=360;m.mapPoints(mid);
    for(float[] p:points){
     float err=(float)Math.hypot(p[0]-mid[0],p[1]-mid[1]);
     if(err<best){best=err;matrix.set(m);centers=dst.clone();}
    }
   }
  }
  return best<14;
 }
 float[] light=new float[4],ratio=new float[4];
 void sense(byte[] data,long now){
  if(state==0&&now-last<90)return;last=now;
  if(state==0){
   if(now-start<2100)return;
   if(!locate(data,155)&&!locate(data,190)&&!locate(data,115)){
    if(now-start<7400)return;
    String prior=getPreferences(0).getString("quadQVGA","");
    if(prior.isEmpty())return;
    centers=new float[8];String[] parts=prior.split(",");
    for(int i=0;i<8;i++)centers[i]=Float.parseFloat(parts[i]);
    log("using previous points");
   }
   log("mapped "+Arrays.toString(centers));state=1;start=now;frames=0;
   matrix.setPolyToPoly(screen,0,centers,0,4);track.map(matrix);test=-1;
   js("mode='base'");return;
  }
  if(state==1){
   if(now-start<1300)return;
   track.scan(data,true);
   if(++frames<12)return;
   float sum=0;int usable=0;for(float v:track.base){sum+=v;if(v>35)usable++;}
   log("base "+sum/14400+" usable "+usable);
   if(usable<6500){demo("墙面过暗");return;}
   StringBuilder stored=new StringBuilder();for(float f:centers)stored.append(f).append(",");
   getPreferences(0).edit().putString("quadQVGA",stored.toString()).apply();
   state=2;scans=processing=hits=0;prev=now;
   js("play('左右换景   ·   上键试玩   ·   下键重置   ·   确定键定位')");
   if(getIntent().getBooleanExtra("check",false)){getIntent().removeExtra("check");timer.postDelayed(this::selfTest,2300);}
   return;
  }
  long t=System.nanoTime();boolean found=track.scan(data,false);processing+=System.nanoTime()-t;
  if(found){
   int x=track.x,y=track.y;hits++;
   if(test>=0&&Math.abs(x-120-test%3*520)<65&&Math.abs(y-105-test/3*255)<75){
    log("zone "+test+" delay "+(now-sent)+" xy "+x+","+y);test=-1;
   }
   trail.point(x,y,now);
   if(now-fire>145||Math.abs(px-x)+Math.abs(py-y)>24){js("touch("+x+","+y+")");px=x;py=y;fire=now;}
  }
  if(++scans==100){
   log("100 frames ms="+(now-prev)+" cpu_us="+processing/100000+" tracked="+hits+" gain="+track.gain+" xy "+px+","+py);
   prev=now;scans=processing=hits=0;
  }
 }
 public void onPreviewFrame(byte[] d,Camera c){
  if(cam!=c||d==null)return;
  sense(d,SystemClock.elapsedRealtime());if(cam==c)c.addCallbackBuffer(d);
 }
}
