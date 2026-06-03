// ─── AUTH ──────────────────────────────────────────────────
const USERS={celador:{user:'celador',pass:'1234',screen:'celador'},admin:{user:'admin',pass:'1234',screen:'admin'},instructor:{user:'instructor',pass:'1234',screen:'instructor'}};
let selectedRole='celador';
let regRole='aprendiz';

function selectRole(r,btn){selectedRole=r;document.querySelectorAll('#login .role-btn').forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');}

function doLogin(){
  const u=document.getElementById('login-user').value.trim();
  const p=document.getElementById('login-pass').value.trim();
  const e=document.getElementById('error-msg');
  const c=USERS[selectedRole];
  if(u===c.user&&p===c.pass){e.style.display='none';showScreen(c.screen);startClocks();}
  else{e.style.display='block';}
}

document.addEventListener('keydown',e=>{if(e.key==='Enter'&&document.getElementById('login').classList.contains('active'))doLogin();});

function logout(){
  document.getElementById('login-user').value='';
  document.getElementById('login-pass').value='';
  document.getElementById('error-msg').style.display='none';
  showScreen('login');
}

function forgotPassword(){toast('Se enviará un enlace de recuperación a tu correo institucional.','info');}

// ─── REGISTER ──────────────────────────────────────────────
function selectRegRole(r,btn){
  regRole=r;
  document.querySelectorAll('#register .role-btn').forEach(b=>b.classList.remove('selected'));
  btn.classList.add('selected');
  document.querySelectorAll('.aprendiz-field').forEach(f=>{f.classList.toggle('show',r==='aprendiz');});
}

function doRegister(){
  const nombre=document.getElementById('reg-nombre').value.trim();
  const email=document.getElementById('reg-email').value.trim();
  const doc=document.getElementById('reg-doc').value.trim();
  const pass=document.getElementById('reg-pass').value;
  const pass2=document.getElementById('reg-pass2').value;
  const terms=document.getElementById('reg-terms').checked;
  if(!nombre||!email||!doc){toast('Por favor completa todos los campos obligatorios.','err');return;}
  if(pass!==pass2){toast('Las contraseñas no coinciden.','err');return;}
  if(pass.length<8){toast('La contraseña debe tener al menos 8 caracteres.','err');return;}
  if(!terms){toast('Debes aceptar los términos y condiciones.','warn');return;}
  toast('¡Cuenta registrada exitosamente! Pendiente de aprobación.');
  setTimeout(()=>showScreen('login'),1500);
}

// ─── NAVIGATION ────────────────────────────────────────────
function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>{s.style.display='none';s.classList.remove('active');});
  const sc=document.getElementById(id);
  sc.style.display='flex';sc.classList.add('active');
}

function showTab(prefix,tabId,navEl){
  const screen=document.getElementById({'cel':'celador','adm':'admin','ins':'instructor'}[prefix]);
  screen.querySelectorAll('.tab-panel').forEach(t=>t.classList.remove('active'));
  if(navEl){screen.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));navEl.classList.add('active');}
  const panel=document.getElementById(tabId);
  if(panel)panel.classList.add('active');
  const titles={
    'cel-inicio':'Panel de Celador','cel-qr':'Escanear QR','cel-personas':'Personas Activas',
    'cel-rondas':'Rondas de Vigilancia','cel-accesos':'Control de Accesos','cel-historial':'Historial de Accesos',
    'cel-incidentes':'Incidentes','cel-visitantes':'Visitantes','cel-alertas':'Centro de Alertas',
    'cel-zonas':'Mapa de Zonas','cel-perfil':'Mi Perfil','cel-config':'Configuración',
    'adm-inicio':'Dashboard Administrativo','adm-personas':'Personas Activas','adm-usuarios':'Gestión de Usuarios',
    'adm-instructores':'Instructores','adm-cursos':'Programas de Formación','adm-horarios':'Horarios Generales',
    'adm-reportes':'Reportes y Estadísticas','adm-alertas':'Centro de Alertas','adm-config':'Configuración',
    'adm-perfil':'Mi Perfil',
    'ins-inicio':'Panel de Instructor','ins-qr':'Escanear QR','ins-fichas':'Mis Fichas',
    'ins-asistencia':'Registro de Asistencia','ins-horario':'Mi Horario','ins-notas':'Notas & Evaluaciones',
    'ins-materiales':'Materiales de Clase','ins-bitacora':'Bitácora Pedagógica','ins-reportes':'Mis Reportes',
    'ins-perfil':'Mi Perfil','ins-config':'Configuración'
  };
  const titleEl=document.getElementById(prefix==='cel'?'cel-page-title':prefix==='adm'?'adm-page-title':'ins-page-title');
  if(titleEl&&titles[tabId])titleEl.textContent=titles[tabId];
}

// ─── QR SCANNER ────────────────────────────────────────────
function openQR(){document.getElementById('qr-overlay').classList.add('active');}
function closeQR(){document.getElementById('qr-overlay').classList.remove('active');}

const scanResults={
  verde:{icon:'✅',title:'Acceso Autorizado',titleClass:'verde-res',boxClass:'verde-res',msg:'El código QR es válido. Persona verificada y autorizada para ingresar.',
    info:[['Nombre','Luis Alberto Herrera'],['Rol','Aprendiz — Ficha 2758640'],['Programa','Tecnología en Software'],['Hora de ingreso',new Date().toLocaleTimeString('es-CO')],['Estado','Dentro del horario permitido']]},
  amarillo:{icon:'⚠️',title:'Revisión Requerida',titleClass:'amarillo-res',boxClass:'amarillo-res',msg:'El código QR es válido pero requiere atención del celador antes de autorizar ingreso.',
    info:[['Nombre','Andrés Felipe Torres'],['Rol','Aprendiz — Ficha 2758644'],['Motivo','3 inasistencias sin justificar'],['Hora',new Date().toLocaleTimeString('es-CO')],['Acción requerida','Verificar con coordinación']]},
  rojo:{icon:'🚫',title:'Acceso Denegado',titleClass:'rojo-res',boxClass:'rojo-res',msg:'Código QR inválido, vencido o persona no autorizada. No permitir ingreso.',
    info:[['Documento escaneado','Desconocido / No registrado'],['Intentos','3 intentos en los últimos 10 min'],['Hora',new Date().toLocaleTimeString('es-CO')],['Motivo','Usuario no registrado en el sistema'],['Acción','Notificar a seguridad']]}
};

function showScanResult(type){
  const r=scanResults[type];
  const box=document.getElementById('result-box');
  box.className='result-box '+r.boxClass;
  document.getElementById('result-icon').textContent=r.icon;
  const title=document.getElementById('result-title');
  title.textContent=r.title;title.className='result-title '+r.titleClass;
  document.getElementById('result-msg').textContent=r.msg;
  document.getElementById('result-info').innerHTML=r.info.map(([l,v])=>`<div class="result-info-row"><span class="result-info-label">${l}</span><span class="result-info-val">${v}</span></div>`).join('');
  document.getElementById('qr-overlay').classList.remove('active');
  document.getElementById('result-overlay').classList.add('active');
}

function closeResult(){
  document.getElementById('result-overlay').classList.remove('active');
  toast('Registro guardado en el historial ✓');
}

// ─── RONDAS ────────────────────────────────────────────────
function startRonda(btn,statusId){
  document.getElementById(statusId).textContent='En curso';
  document.getElementById(statusId).className='status-pill amarillo';
  btn.textContent='Finalizar';btn.onclick=()=>finishRonda(btn,statusId);
  toast('Ronda iniciada. Buen recorrido 👮');
}
function finishRonda(btn,statusId){
  document.getElementById(statusId).textContent='Completada';
  document.getElementById(statusId).className='status-pill verde';
  btn.textContent='Ver';btn.onclick=()=>toast('Reporte de ronda completada','info');
  toast('Ronda completada ✓');
}

// ─── INCIDENTES ────────────────────────────────────────────
function atenderIncidente(){
  const banner=document.getElementById('inc-banner');
  if(banner){banner.style.background='rgba(255,215,0,.08)';banner.style.borderColor='rgba(255,215,0,.3)';banner.innerHTML='<span style="font-size:20px">⚠️</span><div style="flex:1"><strong style="color:var(--acento)">Incidente en revisión:</strong> <span style="font-size:13px">Acceso no autorizado — siendo atendido</span></div><span class="status-pill amarillo">En revisión</span>';}
  const row=document.getElementById('inc-042');
  if(row){row.querySelector('.status-pill').className='status-pill amarillo';row.querySelector('.status-pill').textContent='En revisión';}
  const countEl=document.getElementById('inc-count');if(countEl)countEl.textContent='0';
  const badgeEl=document.getElementById('inc-badge');if(badgeEl)badgeEl.style.display='none';
  toast('Incidente #042 marcado como "En revisión"','warn');
}

function reportarIncidente(){
  toast('Formulario de nuevo incidente abierto','info');
}

// ─── VISITANTES ────────────────────────────────────────────
function registrarVisitante(){
  const nombre=document.getElementById('vis-nombre').value.trim();
  const doc=document.getElementById('vis-doc').value.trim();
  if(!nombre||!doc){toast('Ingresa nombre y documento del visitante.','warn');return;}
  const quien=document.getElementById('vis-quien').value||'—';
  const motivo=document.getElementById('vis-motivo').value;
  const hora=new Date().toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'});
  const tb=document.getElementById('vis-table');
  const row=document.createElement('tr');
  row.innerHTML=`<td>${nombre}</td><td>${doc}</td><td>${quien}</td><td>${hora}</td><td>—</td><td><span class="status-pill azul">Dentro</span></td><td><button class="btn-accion" onclick="registrarSalida(this)">Salida</button></td>`;
  tb.prepend(row);
  document.getElementById('vis-nombre').value='';
  document.getElementById('vis-doc').value='';
  document.getElementById('vis-quien').value='';
  toast(`Visitante "${nombre}" registrado ✓`);
}

function registrarSalida(btn){
  const row=btn.closest('tr');
  const cells=row.querySelectorAll('td');
  const hora=new Date().toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'});
  cells[4].textContent=hora;
  cells[5].innerHTML='<span class="status-pill gris">Salió</span>';
  btn.textContent='Ver';btn.onclick=()=>toast('Visitante ya registró salida','info');
  toast('Salida de visitante registrada ✓');
}

// ─── ALERTAS ───────────────────────────────────────────────
function dismissAlert(id){
  const el=document.getElementById(id);
  if(!el)return;
  el.style.transition='opacity .3s';el.style.opacity='0';
  setTimeout(()=>{el.remove();updateAlertBadge();},300);
  toast('Alerta descartada');
}

function updateAlertBadge(){
  const count=document.getElementById('alertas-list')?.children.length||0;
  const badge=document.getElementById('cel-alert-badge');
  const dot=document.getElementById('cel-notif-dot');
  if(badge)badge.textContent=count;
  if(count===0){
    document.getElementById('alertas-empty').style.display='block';
    if(dot)dot.style.display='none';
  }
}

function dismissAdmAlert(id){
  const el=document.getElementById(id);
  if(!el)return;
  el.style.transition='opacity .3s';el.style.opacity='0';
  setTimeout(()=>{el.remove();
    if(!document.getElementById('adm-alertas-list')?.children.length)
      document.getElementById('adm-alertas-empty').style.display='block';
  },300);
  toast('Alerta descartada');
}

// ─── ASISTENCIA ────────────────────────────────────────────
function guardarAsistencia(){toast('Asistencia guardada exitosamente ✓ — '+new Date().toLocaleTimeString('es-CO'));}

// ─── MATERIALES ────────────────────────────────────────────
function subirMaterial(){
  const nombre=document.getElementById('mat-nombre').value.trim();
  if(!nombre){toast('Ingresa el nombre del material.','warn');return;}
  toast(`Material "${nombre}" subido exitosamente ✓`);
  document.getElementById('mat-nombre').value='';
}

// ─── BITÁCORA ──────────────────────────────────────────────
function guardarBitacora(){
  const act=document.getElementById('bit-actividad').value.trim();
  if(!act){toast('Describe la actividad realizada.','warn');return;}
  const fecha=document.getElementById('bit-fecha').value||new Date().toLocaleDateString('es-CO');
  const obs=document.getElementById('bit-obs').value.trim();
  const list=document.getElementById('bit-list');
  const item=document.createElement('div');item.className='activity-item';
  item.innerHTML=`<div class="activity-dot azul"></div><div class="activity-text"><strong>Ficha 2758640 — ${fecha}:</strong> ${act}${obs?' | Obs: '+obs:''}</div><div class="activity-time">Ahora</div>`;
  list.prepend(item);
  document.getElementById('bit-actividad').value='';document.getElementById('bit-obs').value='';
  toast('Entrada de bitácora guardada ✓');
}

// ─── REPORTES ──────────────────────────────────────────────
function genReport(format){
  const tipo=document.getElementById('rep-tipo')?.value||'Reporte';
  if(format==='vista previa'){toast(`Vista previa de "${tipo}" generada ✓`,'info');}
  else{toast(`Exportando "${tipo}" en ${format}... descargando`,'info');}
}

// ─── PERFIL ────────────────────────────────────────────────
function editarPerfil(){toast('Modo edición de perfil activado','info');}

// ─── PERSONAS ACTIVAS ──────────────────────────────────────
const personas=[
  {em:'👩‍🏫',n:'Ana García',r:'Instructora',t:390},{em:'👮',n:'Carlos Mendoza',r:'Celador',t:425},
  {em:'🎓',n:'Luis Herrera',r:'Aprendiz',t:358},{em:'🎓',n:'Valentina Rueda',r:'Aprendiz',t:301},
  {em:'🎓',n:'Diana Pinto',r:'Aprendiz',t:295},{em:'💼',n:'Marta López',r:'Administrativa',t:400},
  {em:'🎓',n:'Camilo Rodríguez',r:'Aprendiz',t:280},{em:'🧑‍🦱',n:'Pedro Silva',r:'Visitante',t:85},
  {em:'🎓',n:'Laura Mejía',r:'Aprendiz',t:370},{em:'📚',n:'Pedro Gómez',r:'Instructor',t:360},
  {em:'🎓',n:'Sebastián Castro',r:'Aprendiz',t:320},{em:'🎓',n:'María Fernanda T.',r:'Aprendiz',t:340}
];

function buildPersonaGrid(containerId){
  const cont=document.getElementById(containerId);
  if(!cont)return;
  cont.innerHTML='';
  personas.forEach(p=>{
    const card=document.createElement('div');card.className='persona-card';
    const mins=p.t+Math.floor((Date.now()/60000)%60);
    const h=Math.floor(mins/60);const m=mins%60;
    card.innerHTML=`<div class="persona-av">${p.em}</div><div><div class="persona-name">${p.n}</div><div class="persona-role">${p.r}</div><div class="persona-time" data-mins="${p.t}">⏱ ${h}h ${m}m dentro</div></div>`;
    cont.appendChild(card);
  });
}

function updatePersonaTimes(){
  document.querySelectorAll('[data-mins]').forEach(el=>{
    const base=parseInt(el.dataset.mins);
    const extra=Math.floor((Date.now()/60000)%1440);
    const total=base+extra;
    const h=Math.floor(total/60);const m=total%60;
    el.textContent=`⏱ ${h}h ${m}m dentro`;
  });
}

// ─── CLOCKS ────────────────────────────────────────────────
function startClocks(){
  buildPersonaGrid('cel-persona-grid');
  buildPersonaGrid('adm-persona-grid');
  setInterval(()=>{
    const t=new Date().toLocaleTimeString('es-CO');
    ['cel-clock','adm-clock','ins-clock'].forEach(id=>{const e=document.getElementById(id);if(e)e.textContent=t;});
    updatePersonaTimes();
  },1000);
}

// ─── TOAST ─────────────────────────────────────────────────
function toast(msg,type='success'){
  const container=document.getElementById('toast');
  const item=document.createElement('div');
  const icons={success:'✅',warn:'⚠️',err:'🚫',info:'ℹ️'};
  item.className='toast-item'+(type==='warn'?' warn':type==='err'?' err':type==='info'?' info':'');
  item.innerHTML=`<span>${icons[type]||'✅'}</span><span>${msg}</span>`;
  container.appendChild(item);
  setTimeout(()=>{item.style.opacity='0';item.style.transition='opacity .4s';setTimeout(()=>item.remove(),400);},3000);
}

// Init
showScreen('login');
