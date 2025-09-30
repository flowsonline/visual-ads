import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';

const STEP_TEXT = [
  'What are you posting today? Add a short description — I\'ll use it to shape your script & copy.',
  'Great. Tell me a few basics — industry, goal, tone, platform, audience, palette.',
  'Want a voiceover? I can generate a preview right now.',
  'Let\'s make your visual — I\'ll render a static image from your headline and logo.',
  'If you need video, I\'ll assemble it with your image and optional voiceover.',
  'Here\'s your post preview — edit text if you like.',
  'Download ready. I\'ll also share quick best‑practice tips.'
];

export default function Home() {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  // campaign state
  const [brandName, setBrandName] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [industry, setIndustry] = useState('Beauty');
  const [goal, setGoal] = useState('Awareness');
  const [tone, setTone] = useState('Elegant');
  const [platform, setPlatform] = useState('Instagram Reel 9:16');
  const [audience, setAudience] = useState('General');
  const [palette, setPalette] = useState('#8A5BFF');
  const [logoUrl, setLogoUrl] = useState('');
  const [includeTTS, setIncludeTTS] = useState(true);
  const [voice, setVoice] = useState('alloy');

  // results
  const [headline, setHeadline] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState([]);
  const [script, setScript] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [imageJob, setImageJob] = useState(null);
  const [imageResult, setImageResult] = useState('');
  const [videoJob, setVideoJob] = useState(null);
  const [videoUrl, setVideoUrl] = useState('');

  // typewriter
  const [typed, setTyped] = useState('');
  useEffect(() => {
    const txt = STEP_TEXT[step];
    let i = 0;
    setTyped('');
    const id = setInterval(() => {
      setTyped(t => (i < txt.length ? t + txt[i++] : t));
      if (i >= txt.length) clearInterval(id);
    }, 12);
    return () => clearInterval(id);
  }, [step]);

  async function nextFrom0() {
    setErr('');
    if (!brandName.trim()) return setErr('Please add a brand / product name.');
    if (!description.trim()) return setErr('Please add a short description.');
    if (!logoUrl.trim()) return setErr('Please provide a Logo/Inspired Image URL.');
    setBusy(true);
    try {
      const r = await fetch('/api/compose', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ brandName, website, description, industry, goal, tone, platform, audience, palette })
      });
      const data = await r.json();
      if (data.error) throw new Error(data.error);
      setHeadline(data.headline || '');
      setCaption(data.caption || '');
      setHashtags((data.hashtags || []).map(x => '#' + x.replace(/#/g,'')));
      setScript(data.script || '');
      setStep(1);
    } catch(e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function maybeTTS() {
    if (!includeTTS) return setStep(3);
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/tts', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ script, voice })});
      const j = await r.json();
      if (j.error) throw new Error(j.error);
      setAudioUrl(j.audioUrl);
      setStep(3);
    } catch(e){ setErr(e.message); } finally { setBusy(false); }
  }

  async function renderStatic() {
    setBusy(true); setErr(''); setImageResult('');
    try {
      const r = await fetch('/api/renderTemplate', { method:'POST', headers:{'content-type':'application/json'},
        body: JSON.stringify({ template:'static', headline, caption, logoUrl, paletteColor: palette }) });
      const j = await r.json();
      if (j.error) throw new Error(j.error);
      setImageJob(j.response?.id || j.id || j.data?.id || null);
      setStep(4);
    } catch(e){ setErr(e.message); } finally { setBusy(false); }
  }

  
  async function assembleVideo() {
    setBusy(true); setErr('');
    try {
      const fmt = platform.includes('1:1') ? 'square' : (platform.includes('16:9') ? 'wide' : (platform.toLowerCase().includes('story') ? 'story' : 'reel'));
      const r = await fetch('/api/renderVideo', { method:'POST', headers:{'content-type':'application/json'},
        body: JSON.stringify({ format: fmt, headline, imageUrl: logoUrl, audioUrl, paletteColor: palette }) });
      const j = await r.json();
      if (j.error) throw new Error(j.error);
      setVideoJob(j.response?.id || j.id || j.data?.id || null);
      setStep(5);
    } catch(e){ setErr(e.message); } finally { setBusy(false); }
  }

  // pollers
  useEffect(() => {
    let t;
    async function pollImage() {
      if (!imageJob || imageResult) return;
      const r = await fetch('/api/status?id=' + imageJob);
      const j = await r.json();
      if (j.status === 'done' && j.url) { setImageResult(j.url); return; }
      t = setTimeout(pollImage, 4000);
    }
    pollImage();
    return () => clearTimeout(t);
  }, [imageJob, imageResult]);

  useEffect(() => {
    let t;
    async function pollVideo() {
      if (!videoJob || videoUrl) return;
      const r = await fetch('/api/status?id=' + videoJob);
      const j = await r.json();
      if (j.status === 'done' && j.url) { setVideoUrl(j.url); return; }
      t = setTimeout(pollVideo, 4000);
    }
    pollVideo();
    return () => clearTimeout(t);
  }, [videoJob, videoUrl]);

  const tips = useMemo(() => {
    const out = [];
    if (tone.toLowerCase().includes('elegant')) out.push('Keep motion subtle; avoid clutter and let whitespace breathe.');
    if (platform.toLowerCase().includes('reel') || platform.toLowerCase().includes('story')) out.push('Hook in first 2 seconds; add strong first line in captions.');
    out.push('Use 2–3 branded hashtags + 3–5 topical hashtags.');
    out.push('Post when your audience is active; test 2 time windows.');
    return out;
  }, [tone, platform]);

  return (
    <div className="container">
      <div style={{display:'flex',alignItems:'center',gap:14, marginBottom:12}}>
        <Image src="/orion.svg" width={34} height={34} alt="Orion"/>
        <div>
          <div className="h1">Orion — AI Social Media Agent</div>
          <div className="sub">I’ll help design campaigns, create media, and preview your post.</div>
        </div>
      </div>

      <div className="panel">
        <div className="typewriter">{typed}</div>
        <div className="stepper">
          {[0,1,2,3,4,5,6].map(i => <div key={i} className={'step ' + (step===i?'active':'')}>Step {i}</div>)}
        </div>

        {err && <div style={{color:'var(--error)',marginBottom:10}}>{err}</div>}

        {step===0 && (
          <div>
            <div className="row">
              <div>
                <div className="label">Brand / Product Name *</div>
                <input className="input" value={brandName} onChange={e=>setBrandName(e.target.value)}/>
              </div>
              <div>
                <div className="label">Website (optional)</div>
                <input className="input" value={website} onChange={e=>setWebsite(e.target.value)}/>
              </div>
            </div>
            <div className="label" style={{marginTop:12}}>Motive / Description *</div>
            <textarea className="textarea" value={description} onChange={e=>setDescription(e.target.value)} placeholder="What are we promoting? Any offer or deadline?"/>
            <div className="label" style={{marginTop:12}}>Logo / Inspired Image URL *</div>
            <input className="input" value={logoUrl} onChange={e=>setLogoUrl(e.target.value)} placeholder="https://..."/>
            <div style={{display:'flex',gap:10,marginTop:16}}>
              <button className="btn" disabled={busy} onClick={nextFrom0}>Continue</button>
              <div className="help">Image must be publicly accessible by Shotstack (URL).</div>
            </div>
          </div>
        )}

        {step===1 && (
          <div>
            <div className="row">
              <div>
                <div className="label">Industry</div>
                <select className="select" value={industry} onChange={e=>setIndustry(e.target.value)}>
                  {['Beauty','Retail','Food & Beverage','Fitness','Real Estate','Tech'].map(x=><option key={x}>{x}</option>)}
                </select>
              </div>
              <div>
                <div className="label">Goal</div>
                <select className="select" value={goal} onChange={e=>setGoal(e.target.value)}>
                  {['Awareness','Traffic','Conversions','Launch','Event'].map(x=><option key={x}>{x}</option>)}
                </select>
              </div>
            </div>
            <div className="row" style={{marginTop:12}}>
              <div>
                <div className="label">Tone</div>
                <select className="select" value={tone} onChange={e=>setTone(e.target.value)}>
                  {['Elegant','Bold','Energetic','Friendly','Cinematic','Commercial'].map(x=><option key={x}>{x}</option>)}
                </select>
              </div>
              <div>
                <div className="label">Platform & Format</div>
                <select className="select" value={platform} onChange={e=>setPlatform(e.target.value)}>
                  {['Instagram Reel 9:16','Instagram Story 9:16','Square 1:1','Wide 16:9'].map(x=><option key={x}>{x}</option>)}
                </select>
              </div>
            </div>
            <div className="row" style={{marginTop:12}}>
              <div>
                <div className="label">Audience</div>
                <input className="input" value={audience} onChange={e=>setAudience(e.target.value)}/>
              </div>
              <div>
                <div className="label">Palette (primary color)</div>
                <input className="input" value={palette} onChange={e=>setPalette(e.target.value)} placeholder="#8A5BFF"/>
              </div>
            </div>
            <hr/>
            <label style={{display:'flex',alignItems:'center',gap:10}}>
              <input type="checkbox" checked={includeTTS} onChange={e=>setIncludeTTS(e.target.checked)}/>
              Include voiceover script & TTS preview
            </label>
            {includeTTS && (
              <div style={{marginTop:8}}>
                <div className="label">Voice</div>
                <select className="select" value={voice} onChange={e=>setVoice(e.target.value)}>
                  {['alloy','verse','sage','aria','coral'].map(v=><option key={v}>{v}</option>)}
                </select>
              </div>
            )}
            <div style={{display:'flex',gap:10,marginTop:16}}>
              <button className="btn" disabled={busy} onClick={()=>setStep(2)}>Back</button>
              <button className="btn" disabled={busy} onClick={()=>setStep(2)}>Continue</button>
            </div>
          </div>
        )}

        {step===2 && (
          <div>
            <div className="label">Generated Headline</div>
            <div className="input" style={{fontWeight:700}}>{headline}</div>
            <div className="label" style={{marginTop:10}}>Caption</div>
            <textarea className="textarea" value={caption} onChange={e=>setCaption(e.target.value)}/>
            <div className="label" style={{marginTop:10}}>Hashtags</div>
            <div className="input">{hashtags.join(' ')}</div>
            <div className="label" style={{marginTop:10}}>Voiceover Script</div>
            <textarea className="textarea" value={script} onChange={e=>setScript(e.target.value)}/>
            <div style={{display:'flex',gap:10,marginTop:16}}>
              <button className="btn secondary" onClick={()=>setStep(1)}>Back</button>
              <button className="btn" disabled={busy} onClick={maybeTTS}>{includeTTS ? 'Generate TTS' : 'Continue'}</button>
            </div>
            {audioUrl && <audio controls src={audioUrl} style={{marginTop:12,width:'100%'}}/>}
          </div>
        )}

        {step===3 && (
          <div>
            <div className="label">We’ll render a static image using your headline & logo</div>
            <div className="preview">
              {imageResult ? <img src={imageResult} alt="result" style={{maxWidth:'100%',maxHeight:260}}/> : <div className="small">No image yet</div>}
            </div>
            <div style={{display:'flex',gap:10,marginTop:16}}>
              <button className="btn secondary" onClick={()=>setStep(2)}>Back</button>
              <button className="btn" disabled={busy} onClick={renderStatic}>Render Image</button>
            </div>
          </div>
        )}

        {step===4 && (
          <div>
            <div className="label">Image requested — I’m polling Shotstack for the result.</div>
            <div className="preview">
              {imageResult ? <img src={imageResult} alt="result" style={{maxWidth:'100%',maxHeight:260}}/> : <div className="small">Rendering…</div>}
            </div>
            <div style={{display:'flex',gap:10,marginTop:16}}>
              <button className="btn secondary" onClick={()=>setStep(3)}>Back</button>
              <button className="btn" disabled={!imageResult || busy} onClick={assembleVideo}>Assemble Video</button>
              <button className="btn" disabled={!imageResult} onClick={()=>setStep(6)}>Skip to Preview (static only)</button>
            </div>
          </div>
        )}

        {step===5 && (
          <div>
            <div className="label">Video assembly in progress — polling for status.</div>
            <div className="preview">
              {videoUrl ? <video controls src={videoUrl} style={{maxWidth:'100%',maxHeight:280}}/> : <div className="small">Rendering…</div>}
            </div>
            <div style={{display:'flex',gap:10,marginTop:16}}>
              <button className="btn secondary" onClick={()=>setStep(4)}>Back</button>
              <button className="btn" disabled={!videoUrl} onClick={()=>setStep(6)}>Continue</button>
            </div>
          </div>
        )}

        {step===6 && (
          <div>
            <div className="label">Post Preview</div>
            <div className="input" style={{fontWeight:700}} contentEditable suppressContentEditableWarning onBlur={e=>setHeadline(e.currentTarget.textContent)}>{headline}</div>
            <textarea className="textarea" value={caption} onChange={e=>setCaption(e.target.value)} style={{marginTop:10}}/>
            <div className="input" style={{marginTop:10}} contentEditable suppressContentEditableWarning onBlur={e=>setHashtags(e.currentTarget.textContent.split(/\s+/))}>{hashtags.join(' ')}</div>
            <div className="preview" style={{marginTop:12}}>
              {videoUrl ? <video controls src={videoUrl} style={{maxWidth:'100%',maxHeight:280}}/> : (imageResult ? <img src={imageResult} alt="result" style={{maxWidth:'100%',maxHeight:260}}/> : <div className="small">No media yet</div>)}
            </div>
            <div style={{display:'flex',gap:10,marginTop:16}}>
              <button className="btn secondary" onClick={()=>setStep(5)}>Back</button>
              <button className="btn" onClick={()=>setStep(6)}>Save</button>
              <button className="btn" onClick={()=>setStep(6)}>Finalize</button>
              <button className="btn" onClick={()=>setStep(6)}>Download</button>
              <button className="btn" onClick={()=>setStep(6)}>Post Now (Coming Soon)</button>
            </div>
            <hr/>
            <div className="label">Best Practices</div>
            <ul className="tips">{tips.map((t,i)=><li key={i}>{t}</li>)}</ul>
          </div>
        )}
      </div>
    </div>
  );
}
