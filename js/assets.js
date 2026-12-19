/* Percorsi dei modelli 3D (prima erano incorporati nell'HTML in base64). */
const ab=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+' → HTTP '+r.status);return r.arrayBuffer()});
const A={robot:'assets/models/robot.glb'};
const A3='assets/models/museo.glb';
