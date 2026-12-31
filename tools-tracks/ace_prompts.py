BASE='polished modern studio production, instrumental, no vocals'
P={
 'riff':dict(prompt=f"High-energy instrumental pop-rock theme for a children's truck racing adventure. Driving crunchy electric guitar riff, punchy live drums, lively bright synth lead answering the guitar, stadium hand claps on the backbeat, revving engine, catchy repetitive hook, major key, joyful and fast, {BASE}",bpm=156,keyscale='E major'),
 'arena':dict(prompt=f"Upbeat arena rock anthem, fast tempo, stomp and stadium group claps, big distorted electric guitar power chords, melodic lead guitar hook, energetic rock drum kit, bouncy bass, sparkling synth stabs, triumphant, playful, fun action montage music for kids, {BASE}",bpm=150,keyscale='A major'),
 'dance':dict(prompt=f"Dance-pop meets rock, four on the floor kick, chugging electric guitars, bright supersaw synth hook, handclaps, short energetic bursts, racing car energy, cheerful and exciting, forward moving, playful cartoon action theme, {BASE}",bpm=150,keyscale='D major'),
 'punk':dict(prompt=f"Fun pop punk instrumental, very fast drums, palm muted electric guitar verse exploding into a big bright power chord chorus, singable lead guitar melody doubled by synth, crowd claps, sunny, adventurous, racing, {BASE}",bpm=164,keyscale='G major'),
}
P.update({
 'riff2':dict(prompt="High-energy pop rock instrumental, driving distorted electric guitar riff, palm-muted chugs and bright power chords, hard-hitting live rock drums, stadium handclaps, lively synth lead hook, electric bass, uplifting, fast, racing energy, crisp punchy mix",bpm=156,keyscale='E major'),
 'punk2':dict(prompt="Pop punk instrumental, fast punchy drums with crash cymbals, loud crunchy electric guitars left and right, catchy lead guitar melody doubled by synth, crowd claps, feel-good, sunny, adrenaline, crisp modern mix",bpm=164,keyscale='G major'),
 'elec2':dict(prompt="Electronic rock, big beat drums, aggressive catchy electric guitar riff, bright saw synth lead hook, group handclaps, engine rev effects, extreme sports and car racing trailer, exciting, major key, loud crisp mix",bpm=150,keyscale='A major'),
 'stad2':dict(prompt="Stadium rock instrumental, foot stomps and group handclaps, overdriven electric guitar riff, soaring lead guitar hook, driving bass, energetic drum kit, victorious, fast tempo, bright polished mix",bpm=152,keyscale='D major'),
})
P.update({
 'd1':dict(prompt="Punchy live rock drum kit with cracking snare and driving kick leads this instrumental, over a gritty overdriven electric guitar riff, bass guitar and hand claps. A bright synth lead plays a short catchy hook in the chorus. Fast, exciting, uplifting garage rock with clear separated instruments",bpm=156,keyscale='E major'),
 'd2':dict(prompt="pop rock, power pop, instrumental, live drums, snare backbeat, electric guitar riff, power chords, hand claps, synth lead, energetic, uplifting, fast",bpm=160,keyscale='A major'),
 'd3':dict(prompt="An energetic indie rock instrumental with a tight acoustic drum kit, fast hi-hats, big tom fills, jangly and distorted electric guitars trading a catchy riff with a lively synthesizer, handclaps on two and four, bouncy bass line, bright and joyful",bpm=152,keyscale='D major'),
 'd4':dict(prompt="surf rock and punk energy, instrumental, twangy overdriven lead guitar melody, rapid drums, crash cymbals, hand claps, driving bass, car race, fun, fast, dry punchy recording",bpm=164,keyscale='E major'),
})
P.update({
 'g1':dict(prompt="Solo electric guitar opens with a crunchy, catchy riff, then a live rock drum kit, bass guitar and hand claps kick in. The overdriven electric guitar stays loud and upfront, answered by short bright synth stabs. Explosive power chord chorus with a singable lead guitar melody. Fast, bright, fun, high-octane instrumental rock",bpm=156,keyscale='E major'),
 'g2':dict(prompt="High-octane instrumental guitar rock, loud crunchy rhythm electric guitars panned left and right, melodic lead electric guitar, pounding live drums, hand claps, driving bass, feel-good racing anthem in a major key, punchy and dry",bpm=152,keyscale='A major'),
 'p1':dict(prompt="Dance-pop and rock hybrid instrumental, four on the floor kick, snappy snare and hand claps, chopped electric guitar riff, bright catchy synth lead hook, pumping bass, big festival drop, happy, bright, exciting, fast",bpm=150,keyscale='A major'),
})
LYR={'inst':'[Instrumental]','form':'[Intro - guitar riff]\n\n[Verse - instrumental]\n\n[Break - stomp and claps]\n\n[Chorus - instrumental hook]\n\n[Outro - big final hit]'}
