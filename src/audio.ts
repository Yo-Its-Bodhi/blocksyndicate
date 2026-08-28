let context:AudioContext|null=null;
let musicGain:GainNode|null=null;
let ambienceGain:GainNode|null=null;
let musicOscillators:OscillatorNode[]=[];

function createSoundscape(){
 if(context)return context;context=new AudioContext();
 musicGain=context.createGain();musicGain.gain.value=.0001;musicGain.connect(context.destination);
 ambienceGain=context.createGain();ambienceGain.gain.value=.0001;ambienceGain.connect(context.destination);
 const frequencies=[55,82.41,110];
 musicOscillators=frequencies.map((frequency,index)=>{const oscillator=context!.createOscillator();const voice=context!.createGain();oscillator.type=index===0?'sine':'triangle';oscillator.frequency.value=frequency;voice.gain.value=index===0?.42:index===1?.16:.07;oscillator.connect(voice).connect(musicGain!);oscillator.start();return oscillator;});
 const seconds=4;const buffer=context.createBuffer(1,context.sampleRate*seconds,context.sampleRate);const data=buffer.getChannelData(0);let last=0;for(let i=0;i<data.length;i++){const white=Math.random()*2-1;last=last*.985+white*.015;data[i]=last*.7;}const noise=context.createBufferSource();noise.buffer=buffer;noise.loop=true;const filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=520;noise.connect(filter).connect(ambienceGain);noise.start();
 return context;
}

export function unlockAudio(){const audio=createSoundscape();if(audio.state==='suspended')void audio.resume();}

export function syncSoundscape(settings:{music:boolean;ambience:boolean;muted?:boolean},mood='steady'){
 if(!context||!musicGain||!ambienceGain)return;const now=context.currentTime;const muted=Boolean(settings.muted);musicGain.gain.setTargetAtTime(!muted&&settings.music?.018:.0001,now,.6);ambienceGain.gain.setTargetAtTime(!muted&&settings.ambience?.024:.0001,now,.8);const roots:Record<string,number>={steady:55,recession:46.25,late:61.74,tourism:65.41,food:58.27,corporate:51.91,office:55,retail:58.27};const root=roots[mood]??55;musicOscillators.forEach((oscillator,index)=>oscillator.frequency.setTargetAtTime(root*[1,1.5,2][index]!,now,1.5));
}

export function playTone(kind:'click'|'roll'|'buy'|'build'|'income'|'event'|'victory',enabled=true){
 if(!enabled)return;try{unlockAudio();const c=context!;const o=c.createOscillator();const g=c.createGain();const map={click:[240,.025],roll:[110,.12],buy:[390,.16],build:[180,.22],income:[520,.12],event:[150,.2],victory:[660,.5]} as const;const [frequency,duration]=map[kind];o.type=kind==='event'?'sawtooth':'sine';o.frequency.setValueAtTime(frequency,c.currentTime);if(kind==='victory')o.frequency.exponentialRampToValueAtTime(990,c.currentTime+duration);g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.055,c.currentTime+.01);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+duration);}catch{/* Enhancement only. */}}
