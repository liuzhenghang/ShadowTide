package local.tide.redi;
import android.graphics.Matrix;
import java.util.Arrays;
class Tracker {
 static final int W=160,H=90,N=W*H;
 int[] offsets=new int[N],q=new int[N],hist=new int[256];
 float[] base=new float[N],val=new float[N];
 boolean[] mask=new boolean[N];
 int x,y,miss=9;
 float gain;
 void map(Matrix m){
  float[] xy=new float[2*N];
  for(int k=0;k<N;k++){xy[2*k]=8*(k%W)+4;xy[2*k+1]=8*(k/W)+4;}
  m.mapPoints(xy);
  for(int k=0;k<N;k++){
   int u=Math.round(xy[k*2]),v=Math.round(xy[k*2+1]);
   offsets[k]=u<1||v<1||u>=1276||v>=717?-1:(v/3)*320+u/4;
  }
  Arrays.fill(base,256);miss=9;
 }
 boolean scan(byte[] frame,boolean init){
  Arrays.fill(hist,0);int n=0;
  for(int k=0;k<N;k++){
   int j=offsets[k];if(j<0){base[k]=0;continue;}
   float v=(frame[j]&255);
   val[k]=v;
   if(init){base[k]=Math.min(base[k],v);continue;}
   if(base[k]>35){hist[Math.min(255,(int)(128*v/base[k]))]++;n++;}
  }
  if(init||n<1500)return false;
  int a=0;for(int h=0;h<256;h++){a+=hist[h];if(a>=n/2){gain=Math.min(1.12f,h/128f);break;}}
  int total=0;
  for(int k=0;k<N;k++){
   float b=base[k],v=val[k];
   mask[k]=b>35&&v<gain*b*.835f&&gain*b-v>11;
   if(mask[k])total++;
   else if(b>0&&v>b*.87&&v<b&&gain>.95)base[k]+=(v-b)*.001f;
  }
  if(total>N*.44||gain<.35){miss++;return false;}
  float best=0;int bx=0,by=0;
  for(int k=0;k<N;k++)if(mask[k]){
   int len=1,left=W,right=0,top=H,bot=0;
   q[0]=k;mask[k]=false;
   for(int i=0;i<len;i++){
    int z=q[i],u=z%W,v=z/W;
    left=Math.min(left,u);right=Math.max(right,u);top=Math.min(top,v);bot=Math.max(bot,v);
    if(u>0&&mask[z-1]){mask[z-1]=false;q[len++]=z-1;}
    if(u<W-1&&mask[z+1]){mask[z+1]=false;q[len++]=z+1;}
    if(v>0&&mask[z-W]){mask[z-W]=false;q[len++]=z-W;}
    if(v<H-1&&mask[z+W]){mask[z+W]=false;q[len++]=z+W;}
   }
   if(len<16||right-left<2||bot-top<2)continue;
   // Find the end of a silhouette opposite the edge where the arm enters.
   int dir=bot>=H-3?0:left<=2?1:right>=W-3?2:top<=2?3:0;
   int sx=0,sy=0,num=0;
   for(int i=0;i<len;i++){
    int u=q[i]%W,v=q[i]/W;
    if((dir==0?v-top:dir==1?right-u:dir==2?u-left:bot-v)<=4){sx+=u;sy+=v;num++;}
   }
   int tx=4+8*sx/num,ty=4+8*sy/num;
   float score=Math.min(900,len)*(miss<3&&Math.abs(x-tx)+Math.abs(y-ty)<135?1.8f:1);
   if(score>best){bx=tx;by=ty;best=score;}
  }
  if(best==0){miss++;return false;}
  if(miss<2&&Math.abs(bx-x)+Math.abs(by-y)<34){bx=(bx*2+x)/3;by=(by*2+y)/3;}
  x=bx;y=by;miss=0;return true;
 }
}
