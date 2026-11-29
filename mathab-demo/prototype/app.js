/* مَثاب — Interactive, offline, deterministic DEMO (no email or AI connection). */
(() => {
  'use strict';
  const STORAGE_KEY = 'mathab_demo_review_v1';
  const weekdays = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  const statusLabels = {'مقترحة':'مقترحة','تم التقديم':'تم التقديم','تم القبول':'تم القبول','مؤجلة':'مؤجلة','مرفوضة':'مرفوضة','مكتملة':'مكتملة'};
  const statusClasses = {'مقترحة':'new','تم التقديم':'applied','تم القبول':'accepted','مؤجلة':'ignored','مرفوضة':'rejected','مكتملة':'completed'};
  const root = document.getElementById('pageRoot');
  const appView = document.getElementById('appView');
  const siteView = document.getElementById('siteView');
  const modal = document.getElementById('addModal');
  const toast = document.getElementById('toast');
  const today = new Date(); today.setHours(12,0,0,0);
  const isoAfter = (n) => { const d = new Date(today); d.setDate(d.getDate()+n); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); };
  const formatDate = (s) => { const d = new Date(`${s}T12:00:00`); return Number.isNaN(d.getTime()) ? 'غير محدد' : new Intl.DateTimeFormat('ar-SA-u-ca-gregory',{day:'numeric',month:'short'}).format(d); };
  const daysUntil = (s) => Math.round((new Date(`${s}T12:00:00`) - today) / 86400000);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const seed = () => ({
    capacity:42,
    opportunities:[
      {id:'o1',name:'معسكر الذكاء الاصطناعي التطبيقي',provider:'برنامج تدريبي افتراضي',hours:8,day:'السبت',type:'معسكر',status:'مقترحة',deadline:isoAfter(5)},
      {id:'o2',name:'تطوع تنظيم فعالية تقنية',provider:'فريق تطوعي افتراضي',hours:5,day:'الخميس',type:'تطوع',status:'تم التقديم',deadline:isoAfter(3)},
      {id:'o3',name:'ورشة تحليل البيانات',provider:'مركز تدريبي افتراضي',hours:3,day:'الثلاثاء',type:'ورشة',status:'تم القبول',deadline:isoAfter(8)},
      {id:'o5',name:'نادي الابتكار الجامعي',provider:'نادي جامعي افتراضي',hours:4,day:'الأربعاء',type:'نادي',status:'تم القبول',deadline:isoAfter(15)},
      {id:'o6',name:'مبادرة تحدي التصميم',provider:'مجتمع طلابي افتراضي',hours:5,day:'الجمعة',type:'مسابقة',status:'مرفوضة',deadline:isoAfter(-6)},
      {id:'o7',name:'دورة أساسيات الأمن السيبراني',provider:'منصة تعليمية افتراضية',hours:4,day:'الأحد',type:'دورة',status:'مكتملة',deadline:isoAfter(-15)}
    ],
    commitments:[
      {id:'c1',name:'محاضرات الجامعة',hours:15,days:['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس'],kind:'study'},
      {id:'c2',name:'مشروع المقرر',hours:6,days:['الاثنين'],kind:'project'},
      {id:'c3',name:'اجتماعات النادي',hours:3,days:['الأربعاء'],kind:'club'},
      {id:'c4',name:'مراجعة الاختبارات',hours:5,days:['السبت'],kind:'study'}
    ],
    messages:[
      {id:'m1',subject:'تم قبولك في ورشة تحليل البيانات',snippet:'تهانينا! تم قبول طلب الورشة، وتأكد من تسليم العرض القصير قبل الحضور.',account:'بريد التعلم · حساب افتراضي',type:'accept',oppId:'o3',processed:false},
      {id:'m2',subject:'دعوة للتسجيل في هاكاثون الحلول الذكية',snippet:'هاكاثون افتراضي يحتاج 10 ساعات أسبوعيًا. يتطلب إرسال تصور الفكرة الأولية بعد التسجيل خلال 6 أيام (مثال افتراضي).',account:'بريد الأنشطة · حساب افتراضي',type:'new',oppId:'o4',processed:false},
      {id:'m3',subject:'تذكير: قرب إغلاق تسجيل المعسكر',snippet:'يرجى مراجعة متطلبات التقديم قبل انتهاء الموعد، وإرفاق المطلوب.',account:'بريد التعلم · حساب افتراضي',type:'reminder',oppId:'o1',processed:false},
      {id:'m4',subject:'نتيجة طلب مبادرة تحدي التصميم',snippet:'شكرًا لاهتمامك. لم يتم قبول الطلب في هذه الدورة.',account:'بريد الأنشطة · حساب افتراضي',type:'reject',oppId:'o6',processed:true},
      {id:'m5',subject:'دعوة إلى دورة مهارات البحث الذاتي',snippet:'دورة قصيرة تعتمد على مشاهدة المحتوى والحضور فقط، دون مشروع أو تسليم مطلوب (مثال افتراضي).',account:'بريد التعلم · حساب افتراضي',type:'new',oppId:'o8',processed:false}
    ],
    tasks:[
      {id:'t1',name:'مراجعة متطلبات معسكر الذكاء الاصطناعي',deadline:isoAfter(2),related:'o1',done:false},
      {id:'t2',name:'تأكيد حضور ورشة تحليل البيانات',deadline:isoAfter(1),related:'o3',done:false},
      {id:'t3',name:'تجهيز ملف التطوع',deadline:isoAfter(3),related:'o2',done:false},
      {id:'t4',name:'إرسال تحديث مشروع المقرر',deadline:isoAfter(4),related:'',done:false},
      {id:'t5',name:'إكمال الدرس الأخير من دورة الأمن السيبراني',deadline:isoAfter(-2),related:'o7',done:true}
    ],
    deliverables:[
      {id:'d1',name:'تسليم العرض القصير للورشة',deadline:isoAfter(1),related:'o3',status:'بدأت العمل',reminder:true,source:'من رسالة افتراضية'},
      {id:'d2',name:'رفع نموذج الفكرة للمعسكر',deadline:isoAfter(3),related:'o1',status:'لم يبدأ',reminder:true,source:'إضافة افتراضية'},
      {id:'d3',name:'اعتماد ملف التطوع النهائي',deadline:isoAfter(5),related:'o2',status:'بانتظار التقييم',reminder:false,source:'إضافة افتراضية'},
      {id:'d4',name:'تعديل تقرير مشروع المقرر',deadline:isoAfter(2),related:'',status:'يحتاج تعديل',reminder:true,source:'إضافة يدوية'}
    ],
    activity:[
      {id:'a1',message:'تم قبول طلب ورشة تحليل البيانات (مثال)',time:'ضمن بيانات العرض'},
      {id:'a2',message:'تمت إضافة تسليمة العرض القصير للورشة (مثال)',time:'ضمن بيانات العرض'},
      {id:'a3',message:'اكتملت دورة أساسيات الأمن السيبراني (مثال)',time:'ضمن بيانات العرض'}
    ],
    savedPlans:{},
    weeklyDone:{},
    planDraft:null,
    selectedOpp:'o1', chosenPlan:'متوازنة',
    supportRequests:[],
    selectedOppDetail:'o1',
    goals:{focus:'الأمن السيبراني', priority:'التعلّم العملي', workStyle:'متوازن', weeklyTarget:'فرص عالية الأثر'},
    sources:[
      {id:'s1', name:'بريد التعلّم', account:'learn@example.demo', connected:true, scope:'رسائل الدورات والمعسكرات فقط', lastSync:'مثال سابق', notes:'يستخدم لاستخراج الدعوات والقبولات التعليمية.'},
      {id:'s2', name:'بريد الأنشطة', account:'plus@example.demo', connected:true, scope:'الأنشطة الطلابية والهاكاثونات', lastSync:'مثال سابق', notes:'يعرض الرسائل ذات العلاقة بالنوادي والأنشطة والهاكاثونات.'},
      {id:'s3', name:'إضافة يدوية', account:'Manual', connected:true, scope:'إدخال المستخدم مباشرة', lastSync:'مستمر', notes:'لإضافة فرصة أو مهمة أو تسليمة يدويًا عند الحاجة.'}
    ],
    deadlineShifted:{}
  });
  const load = () => { try { const parsed=JSON.parse(localStorage.getItem(STORAGE_KEY)); if(parsed&&Array.isArray(parsed.opportunities)&&Array.isArray(parsed.commitments)&&Array.isArray(parsed.messages)) return parsed; } catch(_){} return seed(); };
  let data = load(), page='dashboard', filter='الكل', lastAnalysis=null, toastTimer, longPressTimer=null, longPressTriggered=false;
  if(!Array.isArray(data.deliverables)) data.deliverables=[];
  if(!Array.isArray(data.supportRequests)) data.supportRequests=[];
  if(!Array.isArray(data.sources)) data.sources=seed().sources;
  if(!data.goals || typeof data.goals!=='object') data.goals=seed().goals;
  if(!data.deadlineShifted || typeof data.deadlineShifted!=='object') data.deadlineShifted={};
  if(!data.selectedOppDetail) data.selectedOppDetail=(data.opportunities[0]||{}).id||'';
  if(!data.weeklyDone || typeof data.weeklyDone!=='object') data.weeklyDone={};
  const tooltip = document.getElementById('uiTooltip');
  const save = () => { try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data));}catch(_){/* private mode */} };
  const committedHours = () => data.commitments.reduce((s,c)=>s+Number(c.hours),0) + data.opportunities.filter(o=>o.status==='تم القبول').reduce((s,o)=>s+Number(o.hours),0);
  const acceptedCount = () => data.opportunities.filter(o=>o.status==='تم القبول').length;
  const pendingCount = () => data.opportunities.filter(o=>o.status==='تم التقديم').length;
  const sourceForMessage = (m) => m.account.includes('بريد التعلم') || m.account.includes('بريد التعلّم') ? 's1' : m.account.includes('بريد الأنشطة') ? 's2' : null;
  const visibleMessages = () => data.messages.filter(m => { const id=sourceForMessage(m); return !id || data.sources.some(s=>s.id===id && s.connected); });
  const unreadCount = () => visibleMessages().filter(m=>!m.processed).length;
  const badge = (s) => `<span class="status ${statusClasses[s]||'new'}">${esc(statusLabels[s]||s)}</span>`;
  const oppSymbol = (type) => ({'معسكر':'✳','تطوع':'♡','ورشة':'✧','دورة':'▣','نادي':'☆','مسابقة':'✦'})[type]||'✦';
  const showToast = (message) => { toast.textContent=message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),3500); };
  const normalizeLabel = (text='') => String(text).replace(/\s+/g,' ').trim();
  const fallbackHint = (el) => {
    if(!el) return '';
    if(el.dataset && el.dataset.hint) return el.dataset.hint;
    const label = normalizeLabel(el.innerText || el.textContent || '');
    if(!label) return '';
    const rules = [
      [/جرّب مَثاب|جولة مَثاب|افتح تجربة مَثاب/, 'يفتح لك النسخة التفاعلية من مَثاب لتشاهد الفكرة عمليًا.'],
      [/نظرة عامة|الرئيسية/, 'ملخص سريع لأولوياتك، فرصك، وقدرتك الحالية هذا الأسبوع.'],
      [/الفرص|فرصي|كل الفرص|استعرض الفرص/, 'يعرض جميع الفرص مع حالتها الحالية من المقترحة إلى المقبولة.'],
      [/جدولي|الجدول/, 'يعرض توزيع التزاماتك والفرص المقبولة على أيام الأسبوع.'],
      [/صندوق الفرص|الرسائل|الرسالة|صندوق/, 'يعرض الرسائل الافتراضية التي قد تضيف فرصًا أو تحدّث حالاتها.'],
      [/مساعد مَثاب|المساعد|حلّل|تحليل|ابدأ التحليل/, 'يقارن الفرصة الجديدة بوقتك والتزاماتك ليعطيك صورة أوضح قبل القرار.'],
      [/إضافة فرصة|أضف فرصة|فرصة جديدة/, 'يفتح نموذجًا لإضافة فرصة جديدة إلى تجربتك الحالية.'],
      [/إعادة ضبط|↻/, 'يعيد بيانات النسخة التجريبية إلى وضعها الأصلي.'],
      [/العودة للموقع التعريفي/, 'يخرج من النسخة التفاعلية ويعيدك إلى الصفحة التعريفية.'],
      [/قدّمت عليها/, 'يحدّث حالة الفرصة إلى تم التقديم ضمن هذه التجربة.'],
      [/أختار وأضف الالتزام/, 'يعتمد هذه الفرصة ويضيفها إلى التزاماتك وجدولك التجريبي.'],
      [/أؤجل الفرصة/, 'يؤجل هذه الفرصة حتى لا تُحسب الآن ضمن قراراتك القريبة.'],
      [/استخراج الفرصة/, 'يحوّل الرسالة التجريبية إلى فرصة واضحة يمكن متابعتها وتحليلها.'],
      [/تحديث الحالة/, 'يحدّث حالة الفرصة بناءً على محتوى الرسالة التجريبية.']
    ];
    for (const [re, hint] of rules) if (re.test(label)) return hint;
    return '';
  };
  const showTooltip = (el) => {
    const hint = fallbackHint(el);
    if(!hint || !tooltip) return;
    tooltip.textContent = hint;
    tooltip.hidden = false;
    const r = el.getBoundingClientRect();
    const top = Math.max(12, r.top - 12);
    const left = Math.min(window.innerWidth - 18, Math.max(18, r.left + r.width/2));
    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
  };
  const hideTooltip = () => { if(tooltip) tooltip.hidden = true; };
  const miniDate = (date) => { const [day,month]=formatDate(date).split(' '); return `<span class="date-tile"><b>${esc(day)}</b><small>${esc(month||'')}</small></span>`; };
  const capPercent = () => Math.min(100,Math.round(committedHours()/Math.max(1,data.capacity)*100));

  const taskPending = () => data.tasks.filter(t=>!t.done);
  const taskDue = () => taskPending().filter(t=>daysUntil(t.deadline)<=3).sort((a,b)=>a.deadline.localeCompare(b.deadline));
  const activeApplications = () => data.opportunities.filter(o=>['تم التقديم','تم القبول','مرفوضة','مكتملة'].includes(o.status));
  const statusCount = (status) => data.opportunities.filter(o=>o.status===status).length;
  const record = (message) => { data.activity.unshift({id:`a${Date.now()}`,message,time:'حدث الآن في التجربة'}); data.activity=data.activity.slice(0,16); };
  const relatedName = (id) => data.opportunities.find(o=>o.id===id)?.name || 'مهمة شخصية';
  const dueLabel = (s) => { const d=daysUntil(s); return d<0?'متأخرة':d===0?'اليوم':d===1?'غدًا':`بعد ${d} أيام`; };
  const deliverableStages=['لم يبدأ','بدأت العمل','يحتاج تعديل','بانتظار التقييم','مكتمل'];
  const deliverablePending = () => data.deliverables.filter(d=>d.status!=='مكتمل');
  const deliverableDue = () => deliverablePending().filter(d=>daysUntil(d.deadline)<=4).sort((a,b)=>a.deadline.localeCompare(b.deadline));
  const deliverableCount = (status) => data.deliverables.filter(d=>d.status===status).length;
  const deliverableStatusClass = (status) => ({'لم يبدأ':'new','بدأت العمل':'accepted','يحتاج تعديل':'applied','بانتظار التقييم':'pending','مكتمل':'completed'})[status] || 'new';
  const supportTypeClass = (type) => ({'مشكلة تقنية':'applied','اقتراح تطوير':'new','استفسار عام':'accepted'})[type] || 'new';
  const submitSupport = ({type,contact,message,source}) => {
    const entry={id:`s${Date.now()}`,type,contact, message, source, date:isoAfter(0), status:'تم الاستلام'};
    data.supportRequests.unshift(entry);
    record(`أُرسلت رسالة دعم (${type})`);
    save();
    return entry;
  };
  const notices = () => {
    const arr=[];
    if(unreadCount()) arr.push({icon:'✉',title:`${unreadCount()} رسائل تحتاج مراجعة`,body:'قد تحمل قبولًا أو فرصة جديدة أو تذكيرًا.',page:'inbox'});
    taskDue().slice(0,2).forEach(t=>arr.push({icon:'✓',title:daysUntil(t.deadline)<0?'مهمة متأخرة':`مهمة ${dueLabel(t.deadline)}`,body:t.name,page:'calendar'}));
    deliverableDue().filter(d=>d.reminder).slice(0,2).forEach(d=>arr.push({icon:'⧉',title:daysUntil(d.deadline)<0?'تسليمة متأخرة':`تسليمة ${dueLabel(d.deadline)}`,body:d.name,page:'calendar'}));
    data.opportunities.filter(o=>o.status==='مقترحة'&&daysUntil(o.deadline)<=3).slice(0,2).forEach(o=>arr.push({icon:'◷',title:`موعد تسجيل ${dueLabel(o.deadline)}`,body:o.name,page:'opportunities'}));
    return arr.slice(0,6);
  };
  const planDays = (o,style) => {
    const base=weekdays.indexOf(o.day); const chosen=style==='مكثفة'?[base,(base+1)%7]:style==='مرنة'?[0,2,4,6]:[base,(base+2)%7,(base+4)%7];
    const distinct=[...new Set(chosen)].map(i=>weekdays[i]);
    const val=Number(o.hours);const div=Math.floor(val/distinct.length),rem=val%distinct.length;
    return Object.fromEntries(distinct.map((d,i)=>[d, div+(i<rem?1:0)]));
  };
  const ensureDraft=(o)=>{if(!data.planDraft||data.planDraft.id!==o.id){data.planDraft={id:o.id,kind:'متوازنة',days:planDays(o,'متوازنة')};}return data.planDraft;};
  const planSum=(p)=>Object.values(p.days).reduce((a,b)=>a+Number(b||0),0);
  const planDetails=(p)=>Object.entries(p.days).filter(([d,h])=>Number(h)>0).map(([d,h])=>`${d}: ${h} س`).join(' • ');



  // Different progress measures: checked-off weekly sessions != occupied hours.
  const weekStartKey = () => {const day=new Date(today);day.setDate(day.getDate()-day.getDay());return [day.getFullYear(),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-');};
  const weekSessions = () => {
    const sessions=[];
    data.commitments.forEach(c=>c.days.forEach(day=>sessions.push({id:`c:${c.id}:${day}`,name:c.name,day,hours:Number(c.hours)/Math.max(1,c.days.length)})));
    data.opportunities.filter(o=>o.status==='تم القبول').forEach(o=>{
      const days=data.savedPlans[o.id]?.days || {[o.day]:Number(o.hours)};
      Object.entries(days).forEach(([day,h])=>{if(Number(h)>0) sessions.push({id:`o:${o.id}:${day}`,name:o.name,day,hours:Number(h)});});
    });
    return sessions.sort((a,b)=>weekdays.indexOf(a.day)-weekdays.indexOf(b.day));
  };
  const checkedSessions=()=>data.weeklyDone[weekStartKey()]||[];
  const countProgress=(complete,total)=>({done:complete,total,percent:total?Math.round((complete/total)*100):0});
  const dashboardProgress = () => {
    const sessions=weekSessions(), doneSessions=new Set(checkedSessions());
    const trackedOpps=data.opportunities.filter(o=>['تم التقديم','تم القبول','مكتملة'].includes(o.status));
    return [
      {name:'إنجاز الجدول',icon:'▦',...countProgress(sessions.filter(s=>doneSessions.has(s.id)).length,sessions.length),explain:'الأنشطة الأسبوعية التي تم تأكيد إنجازها',page:'calendar'},
      {name:'إنجاز المهام',icon:'✓',...countProgress(data.tasks.filter(t=>t.done).length,data.tasks.length),explain:'المهام المكتملة من كل المهام المسجلة',page:'calendar'},
      {name:'تقدّم الفرص',icon:'✧',...countProgress(data.opportunities.filter(o=>o.status==='مكتملة').length,trackedOpps.length),explain:'الفرص المكتملة من الفرص التي دخلت مرحلة التنفيذ أو التقديم',page:'applications'},
      {name:'إنجاز التسليمات',icon:'⧉',...countProgress(data.deliverables.filter(d=>d.status==='مكتمل').length,data.deliverables.length),explain:'التسليمات المكتملة من إجمالي التسليمات',page:'calendar'}
    ];
  };
  const exampleFromMessage=(m)=>{
    if(m.oppId==='o4') return {id:'o4',name:'هاكاثون الحلول الذكية',provider:'جهة تنظيمية افتراضية',hours:10,day:'الجمعة',type:'مسابقة',status:'مقترحة',deadline:isoAfter(9),proposal:{name:'تسليم التصور الأولي للهاكاثون',deadline:isoAfter(6)}};
    if(m.oppId==='o8') return {id:'o8',name:'دورة مهارات البحث الذاتي',provider:'منصة تعليمية افتراضية',hours:2,day:'الاثنين',type:'دورة',status:'مقترحة',deadline:isoAfter(12),proposal:null};
    return null;
  };
  let pendingExtraction=null;
  const openExtractionReview=(m)=>{
    const op=exampleFromMessage(m); if(!op) return;
    pendingExtraction=m.id;
    const summary=document.getElementById('extractSummary');
    summary.innerHTML=`<b>${esc(op.name)}</b><p>نوع الفرصة: ${esc(op.type)} · ${op.hours} ساعة أسبوعيًا</p>`;
    const row=document.getElementById('extractProposalRow');
    row.hidden=!op.proposal;
    if(op.proposal){document.getElementById('extractProposalText').textContent=`${op.proposal.name} — ${formatDate(op.proposal.deadline)}`;document.getElementById('extractInclude').checked=true;}
    document.getElementById('extractNoRequirements').hidden=!!op.proposal;
    document.getElementById('extractModal').showModal();
  };


  const goalTracks = ['الأمن السيبراني','الذكاء الاصطناعي','البحث العلمي','التطوع والقيادة','ريادة الأعمال'];
  const priorityTracks = ['التعلّم العملي','الشهادات والاعتمادات','بناء السيرة الذاتية','المشاركة المجتمعية'];
  const workStyles = ['متوازن','مرن','مكثف'];
  const opportunityProfile = (o) => {
    const byId = {
      o1:{summary:'معسكر افتراضي يركز على التطبيق العملي ومشروع ختامي قصير.', requirements:['مراجعة متطلبات التسجيل','رفع نموذج الفكرة أو الملف المطلوب','متابعة البريد للتحديثات'], outputs:'يساعد على تطوير المهارات التطبيقية وبناء خبرة عملية.'},
      o2:{summary:'فرصة تطوعية للمشاركة في تنظيم فعالية تقنية.', requirements:['رفع ملف التطوع','تأكيد الموعد','الالتزام بالحضور'], outputs:'يعزز الخبرة الميدانية والعمل الجماعي.'},
      o3:{summary:'ورشة قصيرة مع عرض تمهيدي مطلوب قبل الحضور.', requirements:['تأكيد الحضور','إعداد العرض القصير','حضور الورشة'], outputs:'تعلم سريع مع مخرج واضح قابل للقياس.'},
      o4:{summary:'هاكاثون افتراضي يحتاج عملاً جماعيًا وتسليمًا أوليًا ثم مشروعًا نهائيًا.', requirements:['التسجيل','تأكيد الفريق أو الفكرة','متابعة التسليمات المرحلية'], outputs:'يوضح فكرة مَثاب في التخطيط للتسليمات وإعادة الجدولة.'},
      o5:{summary:'نشاط نادي دوري باجتماعات ثابتة وأعمال خفيفة مستمرة.', requirements:['الحضور الدوري','متابعة التكليفات الداخلية'], outputs:'يدعم الاستمرارية وبناء العلاقات.'},
      o7:{summary:'دورة قصيرة أُنجزت كمثال على اكتمال الفرصة.', requirements:['مشاهدة المحتوى','إتمام التقييم الختامي'], outputs:'تمثل فرصة مكتملة ضمن الرحلة.'},
      o8:{summary:'دورة قصيرة قائمة على الحضور أو المشاهدة فقط دون تسليمات.', requirements:['التسجيل','المتابعة الأسبوعية'], outputs:'مثال يوضح أن ليست كل فرصة تحتاج مشروعًا أو تسليمًا.'}
    };
    return byId[o.id] || {summary:'فرصة تطويرية ضمن النسخة التجريبية من مَثاب.', requirements:['مراجعة التفاصيل','تقدير الوقت','اتخاذ القرار'], outputs:'تُعرض هنا كتفاصيل افتراضية قابلة للتطوير.'};
  };
  const relatedTasksFor = (id) => data.tasks.filter(t=>t.related===id);
  const relatedDeliverablesFor = (id) => data.deliverables.filter(d=>d.related===id);
  const goalMatch = (o) => {
    const terms = `${o.name} ${o.type} ${o.provider}`;
    const focus = data.goals.focus || '';
    if(focus.includes('الأمن') && /أمن|سيبراني/.test(terms)) return 'مرتبط مباشرة بهدفك المعرفي';
    if(focus.includes('الذكاء') && /ذكاء|بيانات/.test(terms)) return 'يدعم تركيزك الحالي في الذكاء الاصطناعي';
    if(focus.includes('البحث') && /بحث|ورشة/.test(terms)) return 'متوافق مع تطوير مهارات البحث';
    if(focus.includes('التطوع') && /تطوع|نادي|فعالية/.test(terms)) return 'يعزز هدفك في المشاركة والقيادة';
    return 'الملاءمة متوسطة وتعتمد على أولوياتك الحالية';
  };
  const notificationsPlus = () => {
    const items = [];
    deliverableDue().filter(d=>d.reminder===true).slice(0,3).forEach(d=>items.push({id:`d-${d.id}`, level:daysUntil(d.deadline)<=1?'عاجل':'قريب', title:d.name, note:`${relatedName(d.related)} · ${dueLabel(d.deadline)}`, page:'calendar'}));
    taskDue().slice(0,2).forEach(t=>items.push({id:`t-${t.id}`, level:daysUntil(t.deadline)<=1?'عاجل':'قريب', title:t.name, note:`${relatedName(t.related)} · ${dueLabel(t.deadline)}`, page:'calendar'}));
    visibleMessages().filter(m=>!m.processed).slice(0,2).forEach(m=>items.push({id:`m-${m.id}`, level:'معلومات', title:m.subject, note:m.account, page:'inbox'}));
    const shifted = Object.entries(data.deadlineShifted||{}).slice(0,2);
    shifted.forEach(([oppId, val])=>{ const o=data.opportunities.find(x=>x.id===oppId); if(o&&val) items.unshift({id:`shift-${oppId}`, level:'تحديث', title:`تغير موعد في ${o.name}`, note:'يلزم مراجعة الخطة المقترحة من جديد', page:'assistant'});});
    return items.slice(0,6);
  };
  const fixedScheduleBase = [
    {id:'sch1', day:'الأحد', start:'09:00', end:'12:00', name:'محاضرات الجامعة', kind:'study', related:'c1'},
    {id:'sch2', day:'الاثنين', start:'09:00', end:'11:00', name:'محاضرات الجامعة', kind:'study', related:'c1'},
    {id:'sch3', day:'الثلاثاء', start:'09:00', end:'11:00', name:'محاضرات الجامعة', kind:'study', related:'c1'},
    {id:'sch4', day:'الأربعاء', start:'09:00', end:'11:00', name:'محاضرات الجامعة', kind:'study', related:'c1'},
    {id:'sch5', day:'الخميس', start:'09:00', end:'11:00', name:'محاضرات الجامعة', kind:'study', related:'c1'},
    {id:'sch6', day:'الاثنين', start:'15:00', end:'18:00', name:'مشروع المقرر', kind:'project', related:'c2'},
    {id:'sch7', day:'الأربعاء', start:'13:00', end:'16:00', name:'اجتماعات النادي', kind:'club', related:'c3'},
    {id:'sch8', day:'السبت', start:'16:00', end:'18:00', name:'مراجعة الاختبارات', kind:'study', related:'c4'}
  ];
  const toMinutes = (hm) => { const [h,m]=String(hm).split(':').map(Number); return h*60+m; };
  const fromMinutes = (mins) => `${String(Math.floor(mins/60)).padStart(2,'0')}:${String(mins%60).padStart(2,'0')}`;
  const scheduleSessions = () => {
    const sessions=fixedScheduleBase.map(x=>({...x}));
    const eveningStarts={'الأحد':'17:00','الاثنين':'18:00','الثلاثاء':'16:00','الأربعاء':'18:00','الخميس':'17:00','الجمعة':'15:00','السبت':'18:00'};
    data.opportunities.filter(o=>o.status==='تم القبول').forEach(o=>{
      const plan=data.savedPlans[o.id]?.days || {[o.day]:Number(o.hours)};
      Object.entries(plan).forEach(([day,hours])=>{
        let remaining=Math.round(Number(hours||0)*60);if(remaining<=0)return;
        let dayIndex=weekdays.indexOf(day), start=toMinutes(eveningStarts[day]||'17:00'), part=0;
        while(remaining>0 && part<8){
          const space=1440-start; const duration=Math.min(remaining,space);
          if(duration<=0)break;
          const currentDay=weekdays[(dayIndex+part)%7];
          sessions.push({id:`opp-${o.id}-${day}-${part}`,day:currentDay,start:fromMinutes(start),end:fromMinutes(start+duration),name:o.name,kind:'opportunity',related:o.id,overnight:part>0});
          remaining-=duration;start=0;part++;
        }
      });
    });
    return sessions.sort((a,b)=>weekdays.indexOf(a.day)-weekdays.indexOf(b.day)||toMinutes(a.start)-toMinutes(b.start));
  };
  const scheduleConflicts = () => {
    const items=scheduleSessions(), out=[];
    weekdays.forEach(day=>{
      const dayItems=items.filter(i=>i.day===day).sort((a,b)=>toMinutes(a.start)-toMinutes(b.start));
      for(let i=0;i<dayItems.length;i++)for(let j=i+1;j<dayItems.length;j++){
        const a=dayItems[i],b=dayItems[j];
        if(toMinutes(a.end)>toMinutes(b.start)&&a.id!==b.id) out.push({day,a,b});
      }
    });
    return out;
  };
  const scheduleByDay = () => weekdays.map(day=>({day, items:scheduleSessions().filter(x=>x.day===day)}));
  const openDetail = (id) => { data.selectedOppDetail=id; save(); navigate('detail'); };
  const simulateDeadlineShift = (id) => {
    const target = relatedDeliverablesFor(id)[0];
    if(!target) return false;
    target.deadline = isoAfter(1);
    // تحديث موعد التسليمة لا يعني بالضرورة أن محتواها يحتاج تعديلًا؛ تظل الحالة كما هي.
    data.deadlineShifted[id]=true;
    record(`تغيّر موعد تسليمة مرتبطة بفرصة ${relatedName(id)} في المحاكاة`);
    save();
    return true;
  };

  // Dashboard v5: action-oriented overview, based only on local demo state.
  
  const overview = () => {
    const load=committedHours();
    const remaining=Math.max(0,data.capacity-load);
    const percentage=capPercent();
    const proposed=data.opportunities.filter(o=>o.status==='مقترحة');
    const pending=data.opportunities.filter(o=>o.status==='تم التقديم');
    const accepted=data.opportunities.filter(o=>o.status==='تم القبول');
    const unread=unreadCount();
    const nextOpp=[...proposed].sort((a,b)=>a.deadline.localeCompare(b.deadline))[0];
    const horizonLabel=nextOpp?(daysUntil(nextOpp.deadline)<0?'فات الموعد المسجل':daysUntil(nextOpp.deadline)===0?'اليوم آخر موعد':daysUntil(nextOpp.deadline)===1?'متبقي يوم واحد':`باقي ${daysUntil(nextOpp.deadline)} أيام`):'لا توجد مواعيد تقديم قريبة';
    const timeAdvice=percentage>=95?'السعة شبه مكتملة؛ راجع التزاماتك قبل إضافة فرصة جديدة.':percentage>=70?'الجدول مزدحم نسبيًا؛ استخدم التحليل قبل الالتزام.':'توجد مساحة تقديرية مناسبة، لكن راجع التعارضات الفعلية في التقويم.';
    const summary=[
      {value:proposed.length,label:'فرص تنتظر قرارك',note:'قبل التقديم أو التأجيل',page:'opportunities'},
      {value:pending.length,label:'طلبات قيد المتابعة',note:'ما زالت في الرحلة',page:'applications'},
      {value:accepted.length,label:'فرص مقبولة',note:'تُحسب ضمن التزاماتك',page:'calendar'},
      {value:unread,label:'رسائل تحتاج مراجعة',note:'ضمن صندوق الفرص',page:'inbox'}
    ];
    const notes=notificationsPlus();
    return `<div class="dash-v2">
      <section class="dash-welcome" aria-label="ملخص المساحة">
        <div class="dash-glow"></div>
        <div class="dash-intro">
          <div class="dash-overline"><span>✦</span> مساحتك الذكية · تجربة V5</div>
          <h1>اجمع فرصك، نظّم التزاماتك،<br><span>وأكمل الرحلة بوضوح.</span></h1>
          <p>يعرض مَثاب الصورة كاملة بسرعة: <strong>ما الفرص المتاحة، ما المطلوب لكل فرصة، أين التعارضات، وما الذي يحتاج تنفيذًا أو إعادة تخطيط.</strong></p>
          <div class="dash-hero-actions"><button type="button" class="dash-white-btn" data-page="assistant">✳ ابدأ التحليل <span>←</span></button><button type="button" class="dash-clear-btn" data-add>＋ أضف فرصة</button></div>
        </div>
        <div class="dash-capacity-art" aria-label="استخدام السعة الأسبوعية التقديرية: ${percentage}%">
          <div class="dash-ring" style="--ring-progress:${percentage}%"><div class="dash-ring-center"><span>السعة الأسبوعية</span><strong>${percentage}%</strong><small>مستخدمة تقريبًا</small></div></div>
          <div class="dash-float-note"><span>✧</span><div><strong>${remaining} ساعة</strong><small>متبقية تقديريًا</small></div></div>
        </div>
      </section>
      <section class="quick-journey" aria-label="دليل البدء السريع">
       <div><span class="quick-eyebrow">✦ أول مرة تستخدم مَثاب؟</span><h2>جرّب رحلة فرصة واحدة في 4 خطوات</h2><p>افتح صندوق الفرص، راجع رسالة الهاكاثون، حلّل ملاءمتها لوقتك، ثم تابع التسليمات في الجدول. جميع البيانات افتراضية.</p></div>
       <button type="button" class="btn btn-primary" data-page="inbox">ابدأ من صندوق الفرص ←</button>
      </section>
      <section class="dash-box v41-progress-section" aria-label="نسب الإنجاز"><header class="dash-box-head"><div><span class="dash-kicker">التقدّم الحالي</span><h2>مؤشرات التنفيذ</h2></div><span class="dash-soft-label">تتحدث مع كل تغيير</span></header>
        <div class="v41-progress-grid">${dashboardProgress().map(p=>`<button type="button" class="v41-progress-card" data-page="${p.page}" data-hint="${esc(p.explain)}"><div class="v41-progress-head"><span class="v41-progress-symbol">${p.icon}</span><span class="v41-progress-value">${p.percent}%</span></div><strong>${p.name}</strong><div class="v41-progress-bar"><span style="width:${p.percent}%"></span></div><small>${p.done} من ${p.total||0}</small></button>`).join('')}</div>
      </section>
      <div class="dash-main-grid">
        <section class="dash-box dash-priorities"><header class="dash-box-head"><div><span class="dash-kicker">وش يحتاج انتباهك؟</span><h2>أولوياتك الآن</h2></div><span class="dash-outline-pill">${notes.length} تنبيه</span></header>
          <div class="dash-tasks">${notes.map((n,i)=>`<div class="dash-task"><div class="dash-task-icon dash-tone-${n.level==='عاجل'?'peach':n.level==='قريب'?'mint':'lavender'}">${i+1}</div><div class="dash-task-body"><div class="dash-task-upper"><h3>${esc(n.title)}</h3><span>${esc(n.level)}</span></div><p>${esc(n.note)}</p><button type="button" data-page="${n.page}" class="dash-text-action">افتح القسم <span>←</span></button></div></div>`).join('')||'<p class="muted">لا توجد تنبيهات حرجة الآن.</p>'}</div>
        </section>
        <section class="dash-box dash-time-box"><header class="dash-box-head"><div><span class="dash-kicker">وقتك مهم</span><h2>كيف يبدو هذا الأسبوع؟</h2></div><span class="dash-soft-label">${horizonLabel}</span></header>
          <div class="dash-time-summary"><div><small>الالتزامات الحالية</small><strong>${load} <span>/ ${data.capacity} ساعة</span></strong></div><span class="dash-time-status">${percentage>=95?'مزدحم جدًا':percentage>=70?'مزدحم نسبيًا':'متوازن'}</span></div>
          <div class="dash-time-bar"><span style="width:${percentage}%"></span></div><div class="dash-time-legend"><span>محجوزة: ${load} س</span><span>متبقية: ${remaining} س</span></div><div class="dash-advice"><span>✦</span><p>${timeAdvice}</p></div><button type="button" data-page="calendar" class="dash-outline-button">افتح التقويم التفصيلي <span>←</span></button>
        </section>
        <section class="dash-box dash-week-box"><header class="dash-box-head"><div><span class="dash-kicker">أهدافك الحالية</span><h2>ما الذي يهمك الآن؟</h2></div><button type="button" class="dash-header-link" data-page="sources">المصادر ←</button></header>
          <form id="dashboardGoalsForm" class="goals-form-inline"><label>مجال التركيز<select name="focus">${goalTracks.map(x=>`<option value="${x}" ${data.goals.focus===x?'selected':''}>${x}</option>`).join('')}</select></label><label>الأولوية<select name="priority">${priorityTracks.map(x=>`<option value="${x}" ${data.goals.priority===x?'selected':''}>${x}</option>`).join('')}</select></label><label>أسلوب العمل<select name="workStyle">${workStyles.map(x=>`<option value="${x}" ${data.goals.workStyle===x?'selected':''}>${x}</option>`).join('')}</select></label><label>السعة الأسبوعية<input name="capacity" type="number" min="1" max="168" value="${data.capacity}"></label><button type="submit" class="btn btn-ghost">حفظ الإعدادات</button></form>
          <div class="mini-callout"><span>◎</span><div><b>${esc(data.goals.focus)} · ${esc(data.goals.priority)}</b><p>يستخدم مَثاب هذه التفضيلات لتفسير الفرص وإظهار ملاءمتها بشكل أوضح داخل التحليل.</p></div></div>
        </section>
        <section class="dash-box dash-progress-box"><header class="dash-box-head"><div><span class="dash-kicker">رحلة الفرصة</span><h2>من الرسالة إلى الإنجاز</h2></div><span class="dash-soft-label">نظرة مختصرة</span></header>
          <div class="dash-stage-list">${summary.map((s,i)=>`<button type="button" class="dash-stage dash-stage-${['suggested','pending','accepted','pending'][i]}" data-page="${s.page}"><span class="dash-stage-dot">${i+1}</span><span>${s.label}</span><strong>${s.value}</strong></button>`).join('')}</div>
          <div class="dash-bloom-note"><span>✳</span><div><strong>مَثاب لا يكتفي بالاختيار.</strong><p>يوضح لك ما يجب متابعته بعد القبول: مهام، تسليمات، تعارضات، وإعادة تخطيط عند الحاجة.</p></div></div>
          <button type="button" class="dash-primary-bottom" data-page="assistant">افتح مساعد مَثاب <span>←</span></button>
        </section>
      </div>
      <div class="v3-duo"><section class="dash-box"><header class="dash-box-head"><div><span class="dash-kicker">المهام العاجلة</span><h2>ما الذي يجب إنجازه؟</h2></div><button type="button" class="dash-header-link" data-page="calendar">كل المهام ←</button></header><div class="v3-mini-list">${taskPending().slice(0,3).map(t=>`<div class="v3-mini-row"><span class="v3-dot">◷</span><span><b>${esc(t.name)}</b><small>${esc(dueLabel(t.deadline))} · ${esc(relatedName(t.related))}</small></span><button type="button" class="small-btn" data-task-toggle="${esc(t.id)}">تم ✓</button></div>`).join('')||'<p class="muted">لا توجد مهام معلّقة الآن.</p>'}</div></section><section class="dash-box"><header class="dash-box-head"><div><span class="dash-kicker">آخر المستجدات</span><h2>سجل النشاط</h2></div><span class="dash-soft-label">محاكاة محلية</span></header><div class="v3-timeline">${data.activity.slice(0,5).map(a=>`<div class="v3-event"><span>✧</span><div><b>${esc(a.message)}</b><small>${esc(a.time)}</small></div></div>`).join('')}</div></section></div>
      <section class="dash-box v4-dashboard-deliverables"><header class="dash-box-head"><div><span class="dash-kicker">التسليمات والمتابعة</span><h2>أقرب ما يجب تسليمه</h2></div><button type="button" class="dash-header-link" data-page="calendar">كل التسليمات ←</button></header><div class="v4-deliverable-preview">${deliverableDue().slice(0,3).map(d=>`<div class="v4-deliverable-preview-row"><span>⧉</span><div><b>${esc(d.name)}</b><small>${esc(dueLabel(d.deadline))} · ${esc(relatedName(d.related))}</small></div><span class="status ${deliverableStatusClass(d.status)}">${esc(d.status)}</span></div>`).join('')||'<p class="muted">لا توجد تسليمات عاجلة حاليًا.</p>'}</div></section>
      <section class="dash-box dash-recent"><header class="dash-box-head"><div><span class="dash-kicker">فرص تستحق نظرة</span><h2>آخر الفرص المضافة</h2></div><button type="button" class="dash-header-link" data-page="opportunities">عرض كل الفرص ←</button></header><div class="opportunity-list">${data.opportunities.length?data.opportunities.slice(0,2).map(oppCard).join(''):'<p class="muted">لا توجد فرص بعد. أضف أول فرصة لبدء التجربة.</p>'}</div></section>
      <p class="footer-note dash-demo-note">هذه نسخة تفاعلية ببيانات تجريبية فقط؛ لا يوجد ربط فعلي بالبريد أو الذكاء الاصطناعي أو الإشعارات الخارجية.</p>
    </div>`;
  };

  
  const oppCard = (o) => `<article class="opp-card"><div class="opp-top"><div class="opp-symbol">${oppSymbol(o.type)}</div>${badge(o.status)}</div><div><h3>${esc(o.name)}</h3><div class="opp-provider">${esc(o.provider)}</div></div><div class="opp-meta"><span>◷ ${esc(o.hours)} ساعات / أسبوع</span><span>▦ ${esc(o.day)}</span><span>◌ الموعد: ${esc(formatDate(o.deadline))}</span></div><div class="opp-footer"><span style="font-size:11px;color:#9e95aa">${esc(goalMatch(o))}</span><div style="display:flex;gap:7px;flex-wrap:wrap"><button type="button" class="small-btn" data-detail="${esc(o.id)}">التفاصيل</button><button type="button" class="small-btn outline" ${['تم القبول','مكتملة'].includes(o.status)?'data-page="calendar"':`data-analyze="${esc(o.id)}"`}>${['تم القبول','مكتملة'].includes(o.status)?'التقويم والمهام':'تحليل الملاءمة'}</button>${o.status==='مقترحة'?`<button type="button" class="small-btn outline" data-apply="${esc(o.id)}">سجّل التقديم</button>`:''}</div></div></article>`;
  const opportunities = () => {const set = filter==='الكل' ? data.opportunities : data.opportunities.filter(o=>o.status===filter);return `<div class="page-head"><div><div class="section-kicker">كل جديد يستحق تفكيرًا أوضح ✦</div><h1>الفرص</h1><p>كل فرصة أمامك بمرحلتها الحالية، مع وصول سريع إلى التفاصيل والتحليل والخطوة التالية.</p></div><button class="btn btn-primary" type="button" data-add>＋ فرصة جديدة</button></div><div class="filter-row">${['الكل','مقترحة','تم التقديم','تم القبول','مؤجلة','مكتملة'].map(x=>`<button type="button" class="chip ${filter===x?'active':''}" data-filter="${esc(x)}">${esc(x)}</button>`).join('')}</div>${set.length?`<div class="opportunity-list">${set.map(oppCard).join('')}</div>`:`<div class="empty-state"><div class="empty-icon">✧</div><b>لا توجد فرص هنا بعد</b><p>غيّر التصفية أو أضف فرصة جديدة.</p></div>`}<p class="footer-note">المواعيد والساعات هنا بيانات افتراضية قابلة للتعديل في النموذج.</p>`;};
  const opportunityDetail = () => { const o=data.opportunities.find(x=>x.id===data.selectedOppDetail)||data.opportunities[0]; if(!o) return '<div class="empty-state"><b>لا توجد فرصة مختارة</b></div>'; const profile=opportunityProfile(o); const relTasks=relatedTasksFor(o.id); const relDeliverables=relatedDeliverablesFor(o.id); const shifted=!!data.deadlineShifted[o.id]; return `<div class="page-head"><div><div class="section-kicker">ملف الفرصة ✦</div><h1>${esc(o.name)}</h1><p>صفحة تجمع وصف الفرصة، المتطلبات، المهام، التسليمات، والخطة المقترحة في مكان واحد.</p></div><div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn btn-ghost" data-page="opportunities">كل الفرص ←</button><button type="button" class="btn btn-primary" ${['تم القبول','مكتملة'].includes(o.status)?'data-page="calendar"':`data-analyze="${esc(o.id)}"`}>${['تم القبول','مكتملة'].includes(o.status)?'راجع التنفيذ':'حلّل الملاءمة'}</button></div></div><div class="detail-grid"><section class="panel detail-summary"><div class="panel-header"><h2>ملخص سريع</h2>${badge(o.status)}</div><p>${esc(profile.summary)}</p><div class="opp-meta"><span>النوع: ${esc(o.type)}</span><span>الساعات: ${o.hours} / أسبوع</span><span>آخر موعد: ${formatDate(o.deadline)}</span></div><div class="mini-callout"><span>◎</span><div><b>الملاءمة مع أهدافك</b><p>${esc(goalMatch(o))}. أولوية المستخدم الحالية: ${esc(data.goals.focus)} / ${esc(data.goals.priority)}.</p></div></div>${shifted?'<div class="mini-callout"><span>⚠</span><div><b>موعد متغيّر</b><p>تمت محاكاة تغيير موعد تسليمة. راجع أثره على الخطة قبل الحفظ.</p><button type="button" class="small-btn" data-analyze="'+esc(o.id)+'">أعد تحليل الخطة ←</button></div></div>':''}</section><section class="panel detail-summary"><div class="panel-header"><h2>متطلبات ورحلة التنفيذ</h2><span class="status new">افتراضي</span></div><div class="detail-requirements">${profile.requirements.map((r,i)=>`<div class="detail-req"><b>${i+1}</b><span>${esc(r)}</span></div>`).join('')}</div><div class="detail-outcome"><b>الأثر المتوقع:</b><p>${esc(profile.outputs)}</p></div>${relDeliverables.length?`<button type="button" class="btn btn-ghost" data-sim-change="${esc(o.id)}">محاكاة تغيير موعد</button>`:''}</section><section class="panel detail-summary"><div class="panel-header"><h2>المهام المرتبطة</h2><button type="button" class="small-btn" data-page="calendar">كل المهام</button></div>${relTasks.length?`<div class="v3-mini-list">${relTasks.map(t=>`<div class="v3-mini-row"><span class="v3-dot">◷</span><span><b>${esc(t.name)}</b><small>${esc(dueLabel(t.deadline))}</small></span><button type="button" class="small-btn" data-task-toggle="${esc(t.id)}">${t.done?'تم ✓':'إنجاز'}</button></div>`).join('')}</div>`:'<p class="muted">لا توجد مهام مرتبطة حاليًا.</p>'}</section><section class="panel detail-summary"><div class="panel-header"><h2>التسليمات المرتبطة</h2><button type="button" class="small-btn" data-page="calendar">كل التسليمات</button></div>${relDeliverables.length?`<div class="v4-deliverable-list">${relDeliverables.map(d=>`<article class="v4-deliverable-card"><div class="v4-deliverable-top"><div><h3>${esc(d.name)}</h3><p>${esc(dueLabel(d.deadline))}</p></div><span class="status ${deliverableStatusClass(d.status)}">${esc(d.status)}</span></div></article>`).join('')}</div>`:'<p class="muted">هذه الفرصة لا تتطلب تسليمات حتى الآن.</p>'}${data.savedPlans[o.id]?`<div class="mini-callout"><span>✦</span><div><b>الخطة المحفوظة</b><p>${esc(planDetails(data.savedPlans[o.id]))}</p></div></div>`:''}</section></div>`; };

  
  const calendar = () => { const accepted=data.opportunities.filter(o=>o.status==='تم القبول');const conflictList=scheduleConflicts();return `<div class="page-head"><div><div class="section-kicker">كل شيء في وقته ✦</div><h1>التقويم والمهام والتسليمات</h1><p>يعرض مَثاب الآن نموذجًا أوضح لتوزيع الوقت بالساعات، مع رصد التعارضات، والمهام، والتسليمات، والأنشطة المنجزة.</p></div><button class="btn btn-ghost" type="button" data-page="assistant">حلّل فرصة جديدة ←</button></div><div class="intro-note">▣ هذه أوقات افتراضية لتوضيح الفكرة. في النسخة الفعلية يمكن ربطها بمواعيد أكثر دقة بعد موافقة المستخدم.</div><div class="legend"><span>مشاريع</span><span>دراسة</span><span>أنشطة</span><span>فرص مقبولة</span></div><div class="hourly-schedule">${scheduleByDay().map(day=>`<section class="hour-day"><header><b>${day.day}</b><small>${day.items.length?`${day.items.length} عناصر`:'بدون عناصر'}</small></header><div class="hour-day-list">${day.items.length?day.items.map(item=>`<div class="hour-card ${item.kind}"><b>${esc(item.name)}</b><small>${item.start} — ${item.end}</small></div>`).join(''):'<span class="hour-empty">وقت مرن ✧</span>'}</div></section>`).join('')}</div><div class="section-spacer"><section class="panel"><div class="panel-header"><h2>التعارضات المحتملة</h2><span class="status ${conflictList.length?'applied':'accepted'}">${conflictList.length?`${conflictList.length} تعارض`: 'لا يوجد تعارض'}</span></div>${conflictList.length?`<div class="conflict-list">${conflictList.map(c=>`<div class="conflict-item"><b>${esc(c.day)}</b><p>${esc(c.a.name)} (${c.a.start}–${c.a.end}) يتقاطع مع ${esc(c.b.name)} (${c.b.start}–${c.b.end}).</p></div>`).join('')}</div><div class="mini-callout"><span>✦</span><div><b>لماذا هذا مهم؟</b><p>هذه الشاشة توضّح الفرق بين حساب الساعات فقط وبين وجود تعارض حقيقي في الوقت، وهو ما يميز مَثاب عن قائمة مهام تقليدية.</p></div></div>`:'<p class="muted">لا يوجد تعارض زمني ظاهر في بيانات العرض الحالية.</p>'}</section></div><div class="section-spacer"><section class="dash-box v41-week-sessions"><header class="dash-box-head"><div><span class="dash-kicker">إنجاز فعلي، وليس إشغال ساعات</span><h2>متابعة جلسات الأسبوع</h2></div><span class="dash-soft-label">الأسبوع يبدأ ${esc(formatDate(weekStartKey()))}</span></header><p class="muted">اضغط «أنجزت» بعد إتمام النشاط، وستتحدث نسبة إنجاز الجدول في الرئيسية.</p><div class="v41-week-items">${weekSessions().map(s=>`<div class="v41-week-row ${checkedSessions().includes(s.id)?'done':''}"><button class="v41-week-check" type="button" data-week-session="${esc(s.id)}" aria-pressed="${checkedSessions().includes(s.id)}">${checkedSessions().includes(s.id)?'✓':'○'}</button><div class="v41-week-desc"><b>${esc(s.name)}</b><small>${esc(s.day)} · ${Number(s.hours.toFixed(1))} س مخططة</small></div><span class="v41-week-status">${checkedSessions().includes(s.id)?'مُنجز':'لم يؤكد بعد'}</span></div>`).join('')||'<p class="muted">لا توجد جلسات مسجلة لهذا الأسبوع.</p>'}</div></section></div><div class="section-spacer">${tasksPanel()}</div><div class="section-spacer">${deliverablesPanel()}</div>`; };


  const applications = () => {
    const submitted=activeApplications();
    const appStatus=['تم التقديم','تم القبول','مرفوضة','مكتملة'];
    return `<div class="page-head"><div><div class="section-kicker">تابع كل خطوة ✦</div><h1>طلباتي ونتائجها</h1><p>مو بس تقديم؛ تابع قبولك ورفضك والفرص المكتملة، وغيّر الحالة لتشاهد تأثيرها على لوحة التحكم.</p></div><button type="button" class="btn btn-ghost" data-page="opportunities">استعرض الفرص ←</button></div>
    <section class="v3-stage-strip">${appStatus.map(s=>`<div><strong>${statusCount(s)}</strong><span>${s}</span></div>`).join('')}</section>
    <div class="v3-info"><b>جرّب بنفسك:</b> غيّر حالة طلب تطوع تنظيم فعالية تقنية من «تم التقديم» إلى «تم القبول»، وشاهد كيف يتغيّر جدولك ومؤشر السعة الأسبوعية. هذه محاكاة محلية وليست متابعة حقيقية لطلب.</div>
    <div class="v3-app-grid">${submitted.map(o=>`<article class="v3-app-card"><div class="v3-app-head"><span class="v3-opp-type">${esc(o.type)}</span>${badge(o.status)}</div><h3>${esc(o.name)}</h3><p>${esc(o.provider)} · ${o.hours} س/أسبوع</p><div class="v3-application-flow"><span class="complete">١. تم التقديم</span><span class="${o.status==='تم التقديم'?'current':'complete'}">٢. نتيجة الطلب</span><span class="${o.status==='مكتملة'?'complete':'dim'}">٣. الإنجاز</span></div><label class="v3-status-select">تغيير حالة الطلب في المحاكاة<select data-status-change="${esc(o.id)}">${appStatus.map(s=>`<option value="${s}" ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></label><div class="v3-app-actions"><button type="button" class="small-btn" ${o.status==='تم القبول'?`data-page="calendar"`:`data-analyze="${esc(o.id)}"`} ${o.status==='مكتملة'?'disabled':''}>${o.status==='تم القبول'?'راجع الجدول':'تفاصيل التحليل'}</button><button type="button" class="small-btn outline" data-page="calendar">عرض الجدول ←</button></div></article>`).join('')||'<div class="empty-state"><b>لا توجد طلبات بعد</b><p>قدّم على إحدى الفرص في قسم الفرص لتظهر هنا.</p></div>'}</div><p class="footer-note">جميع النتائج والحالات هنا أمثلة افتراضية. لا يوجد إرسال أو تحديث لطلبات في جهات خارجية.</p>`;
  };

  const tasksPanel = () => {
    const tasks=[...data.tasks].sort((a,b)=>Number(a.done)-Number(b.done)||a.deadline.localeCompare(b.deadline));
    return `<section class="dash-box v3-task-panel"><div class="dash-box-head"><div><span class="dash-kicker">من الالتزام إلى الإنجاز</span><h2>مهامي القادمة</h2></div><button type="button" class="btn btn-ghost" data-add-task>＋ مهمة جديدة</button></div><div class="v3-task-count">${taskPending().length} مهام معلّقة · ${data.tasks.filter(t=>t.done).length} مكتملة</div><div class="v3-task-list">${tasks.map(t=>`<div class="v3-task-item ${t.done?'done':''}"><button type="button" class="v3-task-check" aria-label="${t.done?'إعادة فتح المهمة':'تحديد المهمة منجزة'}" data-task-toggle="${esc(t.id)}">${t.done?'✓':'○'}</button><div class="v3-task-body"><b>${esc(t.name)}</b><small>${esc(relatedName(t.related))}</small></div><span class="v3-task-due">${t.done?'مكتملة':esc(dueLabel(t.deadline))}</span></div>`).join('')}</div></section>`;
  };
  const deliverablesPanel = () => {
    const items=[...data.deliverables].sort((a,b)=>(a.status==='مكتمل')-(b.status==='مكتمل')||a.deadline.localeCompare(b.deadline));
    return `<section class="dash-box v4-deliverables-panel"><div class="dash-box-head"><div><span class="dash-kicker">أمور التسليم تحت السيطرة</span><h2>التسليمات والتنبيهات</h2></div><button type="button" class="btn btn-ghost" data-add-deliverable>＋ تسليمة جديدة</button></div><div class="v4-deliverable-summary"><span class="chip active">المتبقي: ${deliverablePending().length}</span><span class="chip">لم يبدأ: ${deliverableCount('لم يبدأ')}</span><span class="chip">قيد العمل: ${deliverableCount('بدأت العمل')}</span><span class="chip">يحتاج تعديل: ${deliverableCount('يحتاج تعديل')}</span><span class="chip">بانتظار التقييم: ${deliverableCount('بانتظار التقييم')}</span></div><div class="v4-deliverable-list">${items.map(d=>`<article class="v4-deliverable-card ${d.status==='مكتمل'?'done':''}"><div class="v4-deliverable-top"><div><h3>${esc(d.name)}</h3><p>${esc(relatedName(d.related))} · ${esc(d.source||'إضافة يدوية')}</p></div><span class="status ${deliverableStatusClass(d.status)}">${esc(d.status)}</span></div><div class="v4-deliverable-meta"><span>الموعد: ${esc(formatDate(d.deadline))}</span><span>${esc(dueLabel(d.deadline))}</span><button type="button" class="v4-reminder-btn ${d.reminder?'on':''}" data-deliv-reminder="${esc(d.id)}">${d.reminder?'🔔 تذكير داخل اللوحة':'🔕 التذكير متوقف'}</button></div><div class="v4-deliverable-flow">${deliverableStages.map(s=>`<span class="${deliverableStages.indexOf(s)<deliverableStages.indexOf(d.status)||s===d.status?'current':''}">${esc(s)}</span>`).join('')}</div><label class="v3-status-select">حدّث حالة التسليمة<select data-deliv-status="${esc(d.id)}">${deliverableStages.map(s=>`<option value="${s}" ${d.status===s?'selected':''}>${s}</option>`).join('')}</select></label></article>`).join('')||'<div class="empty-state"><b>لا توجد تسليمات بعد</b><p>أضف أول تسليمة يدويًا أو استخرجها من رسالة افتراضية.</p></div>'}</div><div class="v3-info"><b>ماذا توضح هذه الميزة؟</b> يمكنك مشاهدة بسرعة ما الذي <b>اكتمل</b>، وما الذي <b>باقٍ</b>، وما الذي <b>بدأ العمل عليه</b>، وما الذي <b>يحتاج تعديلًا</b>، وما هو <b>بانتظار التقييم</b> — مع موعد وتذكير داخل لوحة التحكم (دون إشعارات خارجية).</div></section>`;
  };
  const inbox = () => `<div class="page-head"><div><div class="section-kicker">من رسائل كثيرة إلى صورة واضحة ✦</div><h1>صندوق الفرص</h1><p>راجع متطلبات الرسالة قبل إضافتها. مو كل فرصة تحتاج تسليمة؛ الدورة قد تكون حضورًا فقط.</p></div><span class="status new">${unreadCount()} رسائل غير معالجة</span></div><div class="intro-note">✉ الرسائل والحسابات أدناه <b>افتراضية تمامًا</b>. الاستخراج الحالي يعتمد على أمثلة وقواعد معروفة مسبقًا، وليس نظام NLP عامًا. لا يوجد وصول فعلي إلى البريد أو إرسال للبيانات.</div><div class="account-tabs">${data.sources.filter(s=>s.connected && s.id!=='s3').map(s=>`<div class="account"><span>●</span> ${esc(s.name)} · حساب افتراضي</div>`).join('')}</div><div class="message-list">${visibleMessages().map(m=>`<article class="message-card"><div class="message-icon">${m.type==='accept'?'✓':m.type==='reminder'?'◷':'✉'}</div><div class="message-main"><h3>${esc(m.subject)}</h3><p>${esc(m.snippet)}</p><small>${esc(m.account)}</small></div><div class="message-actions">${m.processed?'<span class="status accepted">تمت المعالجة ✓</span>':`<button class="small-btn" type="button" data-process="${esc(m.id)}">${m.type==='new'?'استخراج الفرصة':m.type==='accept'?'تحديث الحالة':'تسجيل التذكير'}</button>`}</div></article>`).join('')||'<div class="empty-state"><b>لا توجد رسائل من المصادر المفعّلة</b><p>فعّل مصدرًا من صفحة المصادر والحسابات لعرض رسائله الافتراضية.</p></div>'}</div><div class="v3-info"><b>جرّب الفرق:</b> استخرج الهاكاثون مع اقتراح تسليمة اختيارية، ثم استخرج دورة مهارات البحث دون أي تسليم. بعد ذلك اضغط «استخراج الفرصة» في رسالة الهاكاثون، ثم راجع الفرصة الجديدة واضغط «تحليل الملاءمة». أو جرّب تحديث القبول وشاهد ظهور الطلب في قسم «طلباتي»، ثم تابع التسليمات المرتبطة به في صفحة الجدول والمهام.</div><div class="mini-callout"><span>🔒</span><div><b>خصوصيتك أولًا</b><p>في النسخة الفعلية مستقبلًا، يتطلب الربط إذنًا واضحًا، وصلاحيات محدودة، وإمكانية إلغاء الربط وحذف البيانات. لم تُنفذ هذه التكاملات في النموذج.</p></div></div>`;

  const buildAnalysis = (o) => {
    const base=committedHours()-(o.status==='تم القبول'?Number(o.hours):0); const total=base+Number(o.hours); const available=data.capacity-base;const remaining=data.capacity-total;
    const dailyCollision=data.commitments.some(c=>c.days.includes(o.day))||data.opportunities.some(x=>x.id!==o.id&&x.status==='تم القبول'&&x.day===o.day);
    const severity=remaining<0?'مرتفع':(remaining<4||dailyCollision?'متوسط':'منخفض');
    const headline=severity==='مرتفع'?'جدولك مزدحم بهذه الفرصة':severity==='متوسط'?'ممكنة، لكن تحتاج ترتيبًا':'فرصة تبدو مناسبة مبدئيًا';
    return {id:o.id,severity,base,total,available,remaining,headline,dailyCollision,hours:o.hours};
  };
  
  const assistant = () => { const selectable=data.opportunities.filter(o=>!['مؤجلة','مكتملة','مرفوضة'].includes(o.status)); const chosen=selectable.find(o=>o.id===data.selectedOpp)||selectable[0]; const analysis=lastAnalysis&&lastAnalysis.id===chosen?.id?lastAnalysis:null;
    return `<div class="page-head"><div><div class="section-kicker">فكر قبل الالتزام ✦</div><h1>مساعد مَثاب</h1><p>هنا تظهر قيمة مَثاب: لا يكتفي بعرض الساعات، بل يشرح سبب الخطة، ويفحص أثرها على الوقت والتسليمات والتعارضات المحتملة.</p></div><button type="button" class="btn btn-ghost" data-page="detail">افتح ملف الفرصة ←</button></div><div class="v3-duo"><section class="panel"><div class="panel-header"><h2>بيانات التحليل</h2><span class="status new">تجريبي</span></div>${chosen?`<div class="field-row"><label>اختر الفرصة<select id="analyzeSelect">${selectable.map(o=>`<option value="${esc(o.id)}" ${o.id===data.selectedOpp?'selected':''}>${esc(o.name)}</option>`).join('')}</select></label><label>السعة الأسبوعية الحالية<input id="capacityInput" type="number" min="1" max="168" class="form-control" value="${esc(data.capacity)}" aria-label="السعة الأسبوعية بالساعات"></label></div><div class="info-tip">التحليل يراعي السعة الأسبوعية، والتعارض في اليوم نفسه، والتسليمات القريبة، وأهدافك الحالية.</div></div><div class="result-box"><div class="result-header"><span class="stat-label">التركيز الحالي</span><strong>${esc(data.goals.focus)} / ${esc(data.goals.priority)}</strong></div><div class="meter"><div style="width:${capPercent()}%"></div></div><div class="stat-label">الوضع الحالي: ${committedHours()} من ${data.capacity} ساعة أسبوعيًا.</div></div><button type="button" class="btn btn-primary analyze-button" id="runAnalysis">✳ تحليل ملاءمة الفرصة</button>`:'<div class="empty-state"><b>أضف فرصة أولًا</b></div>'}</section><section class="panel"><div class="panel-header"><h2>نتيجة التحليل</h2><span class="status new">القرار لك</span></div>${analysis?resultMarkup(analysis,chosen):'<div class="empty-state"><div class="empty-icon">✧</div><b>ابدأ بصورة أوضح</b><p>اضغط «تحليل ملاءمة الفرصة» لتظهر نتيجة تقديرية مع تفسير وخطط مختلفة.</p></div>'}</section></div><p><button type="button" class="btn btn-ghost" data-page="reviewlab">◉ افتح مختبر تقييم تفصيلي بالأوزان والتفسيرات</button></p><p class="footer-note">هذا التحليل قاعدة حسابية تجريبية وليس محرك Agentic AI فعليًا، لكنه يوضح كيف يمكن للنظام أن يشرح القرار ويقترح إعادة التخطيط عند التغيير.</p>`;
  };

  
  const resultMarkup = (a,o) => {const plans=[{name:'متوازنة',title:'خطوات موزعة',description:`تقسيم ${o.hours} ساعات على يومين أو ثلاثة مع مساحة للمراجعة.`,why:'تصلح عندما يكون الهدف الحفاظ على الاستمرارية وتقليل الضغط.'},{name:'مرنة',title:'مساحة للتغيّر',description:`تقليل الضغط بتوزيع ${o.hours} ساعات على فترات قصيرة قابلة للتبديل.`,why:'مناسبة عندما تتوقع تغييرات أو وجود التزامات كثيرة حولك.'},{name:'مكثفة',title:'جلسات مركزة',description:`تركيز ساعات الفرصة في يوم أو يومين مع تقليل التشتت.`,why:'مفيدة عندما تفضّل إنجاز العمل في جلسات كبيرة ومحددة.'}]; const relDel=relatedDeliverablesFor(o.id); return `<div class="result-box"><div class="result-header"><span class="stat-label">درجة الضغط المتوقعة</span><span class="status ${a.severity==='مرتفع'?'applied':a.severity==='متوسط'?'new':'accepted'}">${a.severity}</span></div><div class="result-headline">${a.headline}</div><p class="result-text">الالتزامات الحالية <strong>${a.base}</strong> س، والفرصة تحتاج <strong>${a.hours}</strong> س. المجموع المتوقع <strong>${a.total}</strong> من <strong>${data.capacity}</strong> ساعة أسبوعيًا.</p><ul class="result-notes"><li>${a.remaining<0?`قد تتجاوز السعة المحددة بـ ${Math.abs(a.remaining)} ساعات.`:`قد يتبقى لك ${a.remaining} ساعات ضمن السعة المحددة.`}</li><li>${a.dailyCollision?'يوجد نشاط آخر في اليوم نفسه؛ افتح التقويم التفصيلي لمراجعة التعارض الزمني.':'لا يظهر نشاط آخر في اليوم الأساسي ضمن بيانات العرض.'}</li><li>${relDel.length?`هناك ${relDel.length} تسليمة مرتبطة بهذه الفرصة تحتاج متابعة بعد القبول.`:'لا توجد تسليمات مرتبطة بهذه الفرصة حاليًا.'}</li><li>${goalMatch(o)}.</li></ul></div><h3 style="font-size:14px;margin:18px 0 2px">اختر الخطة الأنسب</h3><div class="plan-grid">${plans.map(p=>`<button type="button" class="plan-card ${data.chosenPlan===p.name?'selected':''}" data-plan="${p.name}" aria-pressed="${data.chosenPlan===p.name}"><strong>${p.name}</strong><small>${p.description}</small><span>${p.title} ←</span></button>`).join('')}</div><div class="plan-selection">✦ الخطة المختارة: <strong>${esc(data.chosenPlan)}</strong> — ${esc((plans.find(p=>p.name===data.chosenPlan)||plans[0]).why)}</div>${draftMarkup(o)}<div class="mini-callout"><span>↺</span><div><b>عند تغيّر الموعد أو وصول رسالة جديدة</b><p>في النسخة الفعلية يمكن لمَثاب اقتراح إعادة التخطيط تلقائيًا وطلب موافقتك قبل الاعتماد. في هذه التجربة تستطيع محاكاة ذلك من صفحة تفاصيل الفرصة.</p></div></div><div class="ai-actions">${o.status==='تم القبول'?'<button type="button" class="btn btn-primary" data-page="calendar">راجع الجدول بعد حفظ الخطة</button>':`<button type="button" class="btn btn-primary" data-accept="${esc(o.id)}">اعتمد الفرصة وأضف الالتزام</button>`}<button type="button" class="btn btn-ghost" data-defer="${esc(o.id)}">أجّل الفرصة</button><button type="button" class="btn btn-ghost" data-detail="${esc(o.id)}">افتح التفاصيل</button></div>`;};



  const draftMarkup = (o) => {
    const p=ensureDraft(o), total=planSum(p);
    const valid=total===Number(o.hours);
    const remaining=Number(o.hours)-total;
    const busyDay=weekdays.map(d=>({day:d,hours:data.commitments.reduce((sum,c)=>sum+(c.days.includes(d)?Number(c.hours)/Math.max(1,c.days.length):0),0)+data.opportunities.filter(x=>x.status==='تم القبول').reduce((sum,x)=>sum+(data.savedPlans[x.id]?Number(data.savedPlans[x.id].days[d]||0):(x.day===d?Number(x.hours):0)),0)})).sort((a,b)=>b.hours-a.hours)[0];
    return `<section class="v4-plan-editor"><div class="v3-plan-head"><div><b>عدّل الخطة بذكاء ✨</b><p>استخدم التوزيع الذكي أو ارفع وخفّض كل يوم حتى يتطابق المجموع.</p></div><span class="v3-plan-total ${valid?'valid':'invalid'}">${total} / ${o.hours} س</span></div><div class="v4-plan-toolbar"><button type="button" class="chip ${data.chosenPlan==='متوازنة'?'active':''}" data-plan="متوازنة">إعادة توزيع متوازن</button><button type="button" class="chip ${data.chosenPlan==='مرنة'?'active':''}" data-plan="مرنة">إعادة توزيع مرن</button><button type="button" class="chip ${data.chosenPlan==='مكثفة'?'active':''}" data-plan="مكثفة">إعادة توزيع مكثف</button><button type="button" class="chip" data-plan-clear>تصفير الساعات</button></div><div class="v4-plan-hint">✦ أكثر يوم مزدحم حاليًا: <b>${busyDay.day}</b> (${Number(busyDay.hours.toFixed(1))} س تقريبًا). حاول ألا تضيف ضغطًا إضافيًا إليه.</div><div class="v4-plan-days">${weekdays.map(d=>`<div class="v4-plan-row"><span class="v4-plan-day-name">${d}</span><div class="v4-stepper"><button type="button" class="v4-step-btn" data-plan-step="down" data-day="${esc(d)}">−</button><input type="number" inputmode="numeric" min="0" max="${o.hours}" value="${Number(p.days[d]||0)}" data-plan-day="${esc(d)}" aria-label="ساعات ${esc(d)}"><button type="button" class="v4-step-btn" data-plan-step="up" data-day="${esc(d)}">+</button></div><small>${Number(p.days[d]||0)===0?'بدون تخصيص':`${Number(p.days[d]||0)} س`}</small></div>`).join('')}</div><p class="v3-plan-warning">${valid?'المجموع صحيح! يمكنك حفظ الخطة أو اعتمادها في التجربة.':remaining>0?`باقي ${remaining} س حتى يكتمل مجموع ساعات الفرصة.`:`تجاوزت المطلوب بـ ${Math.abs(remaining)} س؛ خفّف بعض الأيام.`}</p><div class="v3-plan-actions"><button type="button" class="btn btn-ghost" data-save-plan ${valid?'':'disabled'}>حفظ الخطة المقترحة</button>${data.savedPlans[o.id]?`<span class="v3-saved-plan">✓ خطة محفوظة: ${esc(planDetails(data.savedPlans[o.id]))}</span>`:''}</div></section>`;
  };

  const sources = () => { const connected=data.sources.filter(s=>s.connected).length; return `<div class="page-head"><div><div class="section-kicker">شفافية وثقة ✦</div><h1>المصادر والحسابات</h1><p>هذه الصفحة توضّح الحسابات أو المصادر التي يعتمد عليها مَثاب، ونطاق الوصول المسموح، وآخر مزامنة افتراضية. إيقاف المصدر يخفي رسائله في صندوق الفرص دون حذف الفرص السابقة.</p></div><span class="status accepted">${connected} مصادر مفعّلة</span></div><div class="sources-grid">${data.sources.map(src=>`<article class="source-card"><div class="source-top"><div><h3>${esc(src.name)}</h3><small>${esc(src.account)}</small></div><span class="status ${src.connected?'accepted':'ignored'}">${src.connected?'مفعّل':'متوقف'}</span></div><p>${esc(src.notes)}</p><div class="source-meta"><span>النطاق: ${esc(src.scope)}</span><span>آخر مزامنة: ${esc(src.lastSync)}</span></div><div class="source-actions"><button type="button" class="small-btn" data-source-sync="${esc(src.id)}">مزامنة تجريبية</button><button type="button" class="small-btn outline" data-source-toggle="${esc(src.id)}">${src.connected?'إيقاف المصدر':'إعادة التفعيل'}</button></div></article>`).join('')}</div><div class="mini-callout"><span>🔒</span><div><b>كيف يبني هذا الثقة؟</b><p>يوضح للمستخدم ما الذي يمكن قراءته أو إضافته، مع فصل واضح بين البريد، الإدخال اليدوي، والصلاحيات المطلوبة مستقبلًا.</p></div></div>`; };
  const support = () => {
    const requests = data.supportRequests || [];
    return `<div class="page-head"><div><div class="section-kicker">نسمعك بوضوح ✦</div><h1>الدعم الفني والاقتراحات</h1><p>إذا واجهت مشكلة أو عندك فكرة تطوير، أرسلها هنا وسيحفظها مَثاب داخل هذه المحاكاة.</p></div></div><div class="support-app-layout"><section class="panel support-panel"><div class="panel-header"><h2>أرسل رسالة جديدة</h2><span class="status new">نموذج تجريبي</span></div><form id="supportInlineForm" class="support-inline-form"><div class="field-row"><label>نوع الرسالة<select name="type" required><option value="اقتراح تطوير">اقتراح تطوير</option><option value="مشكلة تقنية">مشكلة تقنية</option><option value="استفسار عام">استفسار عام</option></select></label><label>وسيلة التواصل (اختياري)<input name="contact" type="email" placeholder="name@example.com"></label></div><label>التفاصيل<textarea name="message" rows="6" maxlength="500" required placeholder="مثال: أقترح تحسين طريقة عرض التعارضات أو إضافة تنبيه أوضح للتسليمات..."></textarea></label><div class="support-app-actions"><button type="submit" class="btn btn-primary">حفظ الملاحظة التجريبية</button><small class="muted">هذه الرسائل محفوظة محليًا داخل النسخة التجريبية فقط.</small></div></form></section><section class="panel support-panel"><div class="panel-header"><h2>آخر الرسائل المرسلة</h2><span class="status accepted">${requests.length} إجماليًا</span></div>${requests.length?`<div class="support-log">${requests.map(r=>`<article class="support-log-item"><div class="support-log-top"><span class="status ${supportTypeClass(r.type)}">${esc(r.type)}</span><small>${esc(formatDate(r.date))} · ${esc(r.source || 'من داخل مَثاب')}</small></div><b>${esc(r.message)}</b><p>${r.contact?`وسيلة التواصل: ${esc(r.contact)}`:'بدون وسيلة تواصل مرفقة'}</p></article>`).join('')}</div>`:'<div class="empty-state"><div class="empty-icon">✆</div><b>لا توجد رسائل بعد</b><p>أرسل مشكلة أو اقتراحًا، وسيظهر هنا مباشرة داخل التجربة.</p></div>'}<div class="mini-callout"><span>✦</span><div><b>فائدة هذا القسم</b><p>يضيف للمشروع قناة واضحة للدعم والتطوير، ويعطي انطباعًا احترافيًا عند عرض الفكرة.</p></div></div></section></div>`;
  };

  // Explainable REVIEW LAB: deterministic simulation, not production AI.
  const labExamples = {
    hackathon:{title:'هاكاثون الحلول الذكية',weekly:10,prep:2,travel:1,days:6,energy:3,relevance:4,conflict:true,deliverable:true,kind:'هاكاثون', evidence:'دعوة إلى هاكاثون الحلول الذكية. يتطلب 10 ساعات أسبوعيًا، وتسليم تصور مبدئي خلال 6 أيام بعد التسجيل.'},
    course:{title:'دورة البحث الذاتي',weekly:3,prep:0,travel:0,days:14,energy:4,relevance:3,conflict:false,deliverable:false,kind:'دورة',evidence:'دورة مهارات البحث الذاتي، ثلاث ساعات أسبوعيًا، تعتمد على حضور المحتوى فقط، دون مشروع أو تسليم.'}
  };
  let labState = {scenario:'hackathon',capacity:42,committed:30,weekly:10,prep:2,travel:1,days:6,energy:3,relevance:4,conflict:true,plan:'balanced',confirmed:false};
  const labPick=(k)=>{const v=labExamples[k];labState={...labState,...{scenario:k,weekly:v.weekly,prep:v.prep,travel:v.travel,days:v.days,energy:v.energy,relevance:v.relevance,conflict:v.conflict,plan:'balanced',confirmed:false}}};
  const labClamp=(x,low=0,high=100)=>Math.max(low,Math.min(high,x));
  const labEvaluate=()=>{
    const s=labState;
    const required=s.weekly+s.prep+s.travel;
    const free=Math.max(0,s.capacity-s.committed);
    const overload=Math.max(0,required-free);
    const factors=[
      {name:'السعة بعد التحضير والتنقّل',weight:35,score:labClamp(100-overload*24)},
      {name:'تعارض الموعد',weight:20,score:s.conflict?30:100},
      {name:'قرب التسليم',weight:15,score:s.days>=7?100:s.days>=3?70:30},
      {name:'الطاقة المتاحة',weight:10,score:s.energy*20},
      {name:'الارتباط بالأهداف',weight:20,score:s.relevance*20}
    ];
    const score=Math.round(factors.reduce((a,x)=>a+x.score*x.weight/100,0));
    const status=overload>0?'تحتاج إعادة توزيع أو تقليل التزامات':score>=75?'مناسبة مبدئيًا':score>=50?'ممكنة مع مراجعة':'الأفضل التأجيل حاليًا';
    return {required,free,overload,factors,score,status};
  };
  const labDistribution=()=>{
    const total=labState.weekly+labState.prep+labState.travel;
    const spots=labState.plan==='flex'?[0,1,2,3,4,5,6]:labState.plan==='focus'?[1,5]:[1,3,5];
    const shares=Array(7).fill(0),units=Math.round(total);
    for(let i=0;i<units;i++)shares[spots[i%spots.length]]++;
    return shares;
  };
  const reviewLab=()=>{
    const sc=labExamples[labState.scenario];
    return `<div class="lab-header"><div class="lab-kicker">تطوير بناءً على ملاحظات المراجع ✦</div><h1>مختبر القرار في مَثاب</h1><p>مثال قابل للتغيير يشرح كيف نحكم على ملاءمة فرصة، وكيف نراجع محتوى الرسالة، وما الذي يعمل حاليًا وما الذي يحتاج Agentic AI مستقبلًا.</p></div>
    <div class="lab-hero-banner"><div><strong>من رسالة التسجيل إلى قرار مفهوم بالأسباب</strong><div><small>نتيجة تفسيرية بقواعد وأوزان افتراضية؛ ليست احتمال قبول أو تنبؤًا علميًا، ولا تنفذ إجراءات دون موافقة.</small></div></div><span class="badge">محاكاة تفاعلية محلية</span></div>
    <div class="lab-grid">
    <section class="lab-card"><div class="lab-kicker">01 / المعطيات</div><h2>ما الذي يحتاجه القرار؟</h2><label>اختر نوع الفرصة<select id="labScenario"><option value="hackathon" ${labState.scenario==='hackathon'?'selected':''}>هاكاثون مع تسليم مشروع</option><option value="course" ${labState.scenario==='course'?'selected':''}>دورة حضور فقط</option></select></label>
      <div class="lab-input-grid"><label>السعة الأسبوعية (ساعة)<input id="labCapacity" type="number" min="5" max="100" value="${labState.capacity}"></label><label>التزاماتك الحالية (ساعة)<input id="labCommitted" type="number" min="0" max="100" value="${labState.committed}"></label><label>ساعات الفرصة أسبوعيًا<input id="labWeekly" type="number" min="0" max="45" value="${labState.weekly}"></label><label>وقت التحضير (ساعة)<input id="labPrep" type="number" min="0" max="20" value="${labState.prep}"></label><label>التنقّل (ساعة)<input id="labTravel" type="number" min="0" max="20" value="${labState.travel}"></label><label>المدة إلى الموعد (أيام)<input id="labDays" type="number" min="0" max="60" value="${labState.days}"></label></div>
      <div class="lab-range"><div><label for="labEnergy">الطاقة والجاهزية</label><output id="labEnergyOutput">${labState.energy} / 5</output></div><input type="range" min="1" max="5" id="labEnergy" value="${labState.energy}"><small>تقدير ذاتي للتفرغ والقدرة وليس قياسًا طبيًا</small></div>
      <div class="lab-range"><div><label for="labRelevance">الارتباط بالأهداف</label><output id="labRelevanceOutput">${labState.relevance} / 5</output></div><input type="range" min="1" max="5" id="labRelevance" value="${labState.relevance}"></div>
      <label style="display:flex;align-items:center;gap:10px;margin-top:14px"><input type="checkbox" id="labConflict" ${labState.conflict?'checked':''} style="accent-color:#7659de;width:18px;height:18px"><span>هناك تعارض زمني يحتاج مراجعة</span></label>
      <div class="lab-note">تُحتسب ساعات التحضير والتنقّل ضمن الجهد المطلوب، حتى لو لم يوجد موعد متداخل في التقويم. هذا يعالج نقطة مهمة في التقييم الأولي.</div>
    </section>
    <section class="lab-card"><div class="lab-kicker">02 / التفسير</div><h2>كيف خرجت النتيجة؟</h2><div id="labComputed"></div></section>
    <section class="lab-card lab-full"><div class="lab-kicker">03 / البدائل</div><h2>ثلاث خطط… ونفس إجمالي الساعات</h2><p>الفرق ليس في حذف ساعات العمل، بل في توزيعها وطريقة تنفيذها. يختار المستخدم ما يناسب ظروفه، ويمكن تأجيل الفرصة إن كان الضغط مرتفعًا.</p><div class="lab-plan-switch"><button type="button" data-lab-plan="balanced" class="${labState.plan==='balanced'?'active':''}">⚖️ متوازنة</button><button type="button" data-lab-plan="flex" class="${labState.plan==='flex'?'active':''}">🌿 مرنة</button><button type="button" data-lab-plan="focus" class="${labState.plan==='focus'?'active':''}">🚀 مكثفة</button></div><div id="labPlan"></div></section>
    <section class="lab-card"><div class="lab-kicker">04 / استخراج الرسائل</div><h2>كيف نتعامل مع اختلاف الرسائل؟</h2><p>في النموذج الحالي توجد أمثلة وقواعد محددة لتوضيح الاستنتاج، وليست قراءة شاملة لكل صيغ البريد. المراجع يستطيع رؤية النص المصدر قبل الإضافة.</p><div class="lab-text-sample" id="labMessageText">${esc(sc.evidence)}</div><div class="lab-evidence" style="margin-top:13px" id="labEvidence"></div><label style="display:flex;gap:9px;align-items:center;margin-top:15px"><input type="checkbox" id="labApprove" ${labState.confirmed?'checked':''} style="width:18px;height:18px;accent-color:#7659de"><span>اطلعت على المعطيات وأوافق على إضافتها في المحاكاة</span></label><div class="lab-actions"><button type="button" class="btn btn-ghost" data-page="inbox">جرّب صندوق الفرص الحقيقي داخل النموذج ←</button></div><div class="lab-note" id="labConsentText">قبل الموافقة، تبقى هذه المعلومات مثالًا للشرح دون إضافة التزام جديد.</div></section>
    <section class="lab-card"><div class="lab-kicker">05 / دور Agentic AI والخصوصية</div><h2>ما دور الوكيل الذكي فعلًا؟</h2><div class="lab-flow"><span>رسالة جديدة</span><span>استخراج + تحقّق</span><span>تقييم + بدائل</span><span>موافقة ثم متابعة</span></div><div class="lab-columns"><div class="lab-mini"><b>المنفَّذ الآن</b><p>قواعد وأمثلة افتراضية، نتيجة رقمية قابلة للتفسير، تعديل المعطيات، مراجعة المستخدم.</p></div><div class="lab-mini"><b>Agentic AI مستقبلًا</b><p>يرصد التغيّر، يستخرج المعاني من رسائل متنوعة، يقترح إعادة التخطيط ويتابع النتائج، مع طلب الموافقة.</p></div><div class="lab-mini"><b>ضوابط الأمان</b><p>إذن صريح لكل مصدر، أقل صلاحيات ممكنة، مراجعة قبل الحفظ، وإلغاء الربط وحذف البيانات عند الطلب.</p></div></div><p class="lab-note">لا يستخدم هذا النموذج بريدًا حقيقيًا أو OAuth أو إرسالًا خارجيًا؛ بعض حالة العرض تُحفظ محليًا في هذا المتصفح فقط.</p></section>
    <section class="lab-card lab-full"><div class="lab-kicker">06 / القيمة المضافة</div><h2>أين يتموضع مَثاب بين الأدوات الموجودة؟</h2><p>هذه مقارنة في <b>مجال التركيز</b>، وليست ادعاء بأن الأدوات الأخرى تفتقر إلى التخطيط الذكي.</p><table class="lab-comparison"><thead><tr><th>الحل</th><th>يركز على</th><th>أين تركز تجربة مَثاب؟</th></tr></thead><tbody><tr><td>Notion Calendar</td><td>عرض المواعيد وقواعد البيانات بجوار التقويم</td><td>قرار قبول فرصة تدريب/تطوع من رسالة، مع متطلبات وتسليمات مرتبطة بها</td></tr><tr><td>Reclaim.ai</td><td>الجدولة الذكية وإعادة تنظيم الوقت والمهام</td><td>تتبّع رحلة الفرصة من الدعوة والتقديم إلى التسليم والتقييم، وليس توزيع الوقت فقط</td></tr><tr><td>مَثاب · الفكرة المستهدفة</td><td>فرص تطوير متنوعة + حالات طلب + مهام وتسليمات</td><td>مراجعة قبل الالتزام، تفسير القرار، والخيار النهائي للمستخدم</td></tr></tbody></table><div class="lab-note">للمقارنة المرجعية: <a href="https://www.notion.com/help/use-notion-calendar-with-notion" target="_blank" rel="noopener" style="text-decoration:underline">وثائق Notion Calendar</a> · <a href="https://help.reclaim.ai/en/articles/15280604-reclaim-2-0-faq" target="_blank" rel="noopener" style="text-decoration:underline">وثائق Reclaim 2.0</a>. التميّز المقترح يحتاج اختبارًا مع مستخدمين لإثباته، ولم تُنفّذ هذه التكاملات بعد.</div></section>
    </div>`;
  };
  const labComputed=()=>{
    const r=labEvaluate();
    const parts=r.factors.map(f=>`<div class="lab-factor"><b>${f.name} · ${f.weight}%</b><div class="bar"><span style="width:${f.score}%"></span></div><em>${Math.round(f.score)}</em></div>`).join('');
    const notes=[`المتاح بعد الالتزامات: <b>${r.free} ساعات</b>. المطلوب للفرصة مع التحضير والتنقل: <b>${r.required} ساعة</b>.`,r.overload>0?`يوجد عجز <b>${r.overload} ساعات</b>؛ حتى لو كانت النقاط الأخرى جيدة فلا ينبغي اعتمادها دون تعديل.`:'لا يوجد تجاوز للسعة الأسبوعية في الأرقام المدخلة.',labState.conflict?'يوجد تعارض مواعيد معلن؛ تحتاج التفاصيل الزمنية إلى مراجعة.':'لم يُسجّل تعارض؛ هذا لا يضمن توافر فترات تركيز كافية.'];
    return `<div class="lab-score-box"><div class="lab-score-num" style="--score:${r.score}%"><strong>${r.score}<small style="font-size:12px">/100</small></strong></div><div><h2>${r.status}</h2><p>مؤشر توضيحي من 100 وفق أوزان معلنة، لا حكمًا نهائيًا ولا مقياس احتمال نجاح.</p></div></div><div class="lab-factor-list">${parts}</div><div class="lab-status-notes">${notes.map(n=>`<div>${n}</div>`).join('')}</div><div class="lab-note">طريقة الحساب: مجموع (درجة كل عامل × وزنه). الأوزان التجريبية: السعة 35%، التعارض 20%، قرب الموعد 15%، الطاقة 10%، صلة الأهداف 20%.</div>`;
  };
  const labPlanMarkup=()=>{const vals=labDistribution(),total=vals.reduce((a,b)=>a+b,0),info={balanced:'توزيع العمل على ثلاثة أيام يفصل بينها وقت للمراجعة.',flex:'جلسات قصيرة موزعة يوميًا تحتاج متابعة منتظمة.',focus:'تركيز الجهد في يومين فقط يتطلب فترات طويلة نسبيًا.'};return `<div class="lab-week">${weekdays.map((day,i)=>`<div class="lab-day"><b>${day}</b><div class="lab-column"><i style="height:${Math.max(3,vals[i]/Math.max(1,...vals)*100)}%"></i></div><small>${vals[i]} س</small></div>`).join('')}</div><div class="lab-note">${info[labState.plan]} · الإجمالي ${total} ساعة كما في معطيات الفرصة؛ لا تُحذف ساعات لتبدو الخطة أفضل.</div>`;};
  function updateLabView(){
    if(page!=='reviewlab')return;
    const obj=document.getElementById('labComputed');if(!obj)return;
    obj.innerHTML=labComputed();
    document.getElementById('labPlan').innerHTML=labPlanMarkup();
    document.querySelectorAll('[data-lab-plan]').forEach(x=>x.classList.toggle('active',x.dataset.labPlan===labState.plan));
    document.getElementById('labEnergyOutput').textContent=labState.energy+' / 5';
    document.getElementById('labRelevanceOutput').textContent=labState.relevance+' / 5';
    const ex=labExamples[labState.scenario];
    document.getElementById('labMessageText').textContent=ex.evidence;
    document.getElementById('labEvidence').innerHTML=`<div><b>نوع الرسالة</b><span>${ex.kind} · مثال معروف مسبقًا</span></div><div><b>الوقت المذكور</b><span>${labState.weekly} ساعات أسبوعيًا · قابل للتصحيح</span></div><div><b>هل ذُكر تسليم؟</b><span>${ex.deliverable?'نعم — تصور مبدئي':'لا — حضور أو متابعة فقط'}</span></div><div><b>المصدر والثقة</b><span>نص تجريبي محدد؛ يحتاج موافقة بشرية</span></div>`;
    document.getElementById('labApprove').checked=labState.confirmed;
    document.getElementById('labConsentText').textContent=labState.confirmed?'تمت الموافقة على المعطيات في هذا العرض فقط؛ لم يُسجّل شيء في بريد أو خدمة خارجية.':'قبل الموافقة، تبقى هذه المعلومات مثالًا للشرح دون إضافة التزام جديد.';
  }
  document.addEventListener('input',(e)=>{
    const names={labCapacity:'capacity',labCommitted:'committed',labWeekly:'weekly',labPrep:'prep',labTravel:'travel',labDays:'days',labEnergy:'energy',labRelevance:'relevance'};
    if(!(e.target.id in names))return;
    const key=names[e.target.id],v=Number(e.target.value);
    if(!Number.isFinite(v))return;
    labState[key]=labClamp(v,key==='energy'||key==='relevance'?1:0, key==='energy'||key==='relevance'?5:100);
    updateLabView();
  });
  document.addEventListener('change',(e)=>{
    if(e.target.id==='labScenario'){labPick(e.target.value);render();return;}
    if(e.target.id==='labConflict'){labState.conflict=e.target.checked;updateLabView();return;}
    if(e.target.id==='labApprove'){labState.confirmed=e.target.checked;updateLabView();return;}
  });

  const names={reviewlab:'مختبر القرار',dashboard:'نظرة عامة',opportunities:'الفرص',detail:'تفاصيل الفرصة',applications:'طلباتي',calendar:'التقويم والمهام',inbox:'صندوق الفرص',sources:'المصادر والحسابات',assistant:'مساعد مَثاب',support:'الدعم الفني'};
  function render(){ const views={reviewlab:reviewLab,dashboard:overview,opportunities,detail:opportunityDetail,applications,calendar,inbox,sources,assistant,support}; root.innerHTML=(views[page]||overview)();if(page==='reviewlab')updateLabView();document.getElementById('breadcrumbs').textContent=`مساحتي / ${names[page]}`;document.getElementById('inboxBadge').textContent=unreadCount();document.querySelectorAll('[data-page]').forEach(el=>{if(el.classList.contains('side-link')||el.classList.contains('mobile-tab'))el.classList.toggle('active',el.dataset.page===page);}); }
  function navigate(where){page=names[where]?where:'dashboard'; if(page!=='assistant')lastAnalysis=null;render();window.scrollTo({top:0,behavior:'smooth'});}
  function openApp(){siteView.hidden=true;appView.hidden=false;document.body.style.background='#faf9fd';navigate('dashboard');}
  function goHome(){appView.hidden=true;siteView.hidden=false;document.body.style.background='#fff';window.scrollTo({top:0,behavior:'smooth'});}
  function analysisFor(id){const o=data.opportunities.find(x=>x.id===id);if(!o)return;data.selectedOpp=id;data.selectedOppDetail=id;data.chosenPlan='متوازنة';data.planDraft=null;lastAnalysis=buildAnalysis(o);save();navigate('assistant');}
  function openModal(){const form=document.getElementById('addOpportunityForm');form.reset();form.elements.deadline.min=isoAfter(0);form.elements.deadline.value=isoAfter(7); if(modal.showModal)modal.showModal();else modal.setAttribute('open','');}
  function closeModal(){if(modal.close)modal.close();else modal.removeAttribute('open');}
  document.addEventListener('mouseover',(e)=>{
    if(!window.matchMedia('(hover: hover)').matches) return;
    const el=e.target.closest('button, a, [data-hint]');
    if(!el) return;
    const hint=fallbackHint(el);
    if(hint) showTooltip(el);
  });
  document.addEventListener('mouseout',(e)=>{
    if(!window.matchMedia('(hover: hover)').matches) return;
    const rel=e.relatedTarget;
    if(rel && rel.closest && rel.closest('#uiTooltip')) return;
    hideTooltip();
  });
  document.addEventListener('focusin',(e)=>{
    const el=e.target.closest && e.target.closest('button, a, [data-hint]');
    if(el && fallbackHint(el)) showTooltip(el);
  });
  document.addEventListener('focusout',()=>hideTooltip());
  document.addEventListener('touchstart',(e)=>{
    const el=e.target.closest && e.target.closest('button, a, [data-hint]');
    if(!el) return;
    clearTimeout(longPressTimer);
    longPressTriggered = false;
    longPressTimer = setTimeout(()=>{
      const hint = fallbackHint(el);
      if(hint){ showToast(hint); longPressTriggered = true; }
    }, 480);
  }, {passive:true});
  ['touchend','touchmove','touchcancel'].forEach(evt=>document.addEventListener(evt,()=>clearTimeout(longPressTimer),{passive:true}));
  document.addEventListener('click',(e)=>{
    if(longPressTriggered){ longPressTriggered=false; return; }
    const button=e.target.closest('button');if(!button)return;
    if(button.matches('[data-open-app]'))return openApp();
    if(button.matches('[data-open-reviewlab]')){ if(appView.hidden) openApp(); return navigate('reviewlab'); }
    if(button.matches('[data-open-support]')){ if(appView.hidden) openApp(); return navigate('support'); }
    if(button.matches('[data-go-home]'))return goHome();
    if(button.matches('[data-page]'))return navigate(button.dataset.page);
    if(button.matches('[data-week-session]')){
      const id=button.dataset.weekSession;
      if(!weekSessions().some(s=>s.id===id)) return;
      const key=weekStartKey(), checked=new Set(data.weeklyDone[key]||[]);
      if(checked.has(id)) checked.delete(id);else checked.add(id);
      data.weeklyDone[key]=[...checked];record('تحدّث إنجاز أحد أنشطة الجدول الأسبوعي');save();render();showToast('تحدثت نسبة إنجاز الجدول في الرئيسية.');return;
    }
    if(button.matches('[data-extract-cancel]')){pendingExtraction=null;document.getElementById('extractModal').close();return;}
    if(button.matches('[data-extract-confirm]')){
      const m=data.messages.find(x=>x.id===pendingExtraction), op=m&&exampleFromMessage(m);
      if(!m||!op||m.processed)return;
      if(!data.opportunities.some(x=>x.id===op.id)){
        const {proposal,...newOpp}=op;data.opportunities.push(newOpp);
        if(proposal && document.getElementById('extractInclude').checked){data.deliverables.push({id:`d${Date.now()}`,name:proposal.name,deadline:proposal.deadline,related:op.id,status:'لم يبدأ',reminder:true,source:'اقتراح من رسالة افتراضية · بموافقتك'});}
      }
      m.processed=true;pendingExtraction=null;record(`أضفت فرصة ${op.name} من رسالة تجريبية بعد مراجعتك`);save();document.getElementById('extractModal').close();navigate('opportunities');showToast(op.proposal?'أضفت الفرصة، وأُدرجت التسليمة فقط بحسب اختيارك.':'أضفت الدورة دون مهام أو تسليمات.');return;
    }

    if(button.matches('[data-add-task]')){const dlg=document.getElementById('taskModal');const f=document.getElementById('addTaskForm');f.reset();f.elements.taskdate.value=isoAfter(2);document.getElementById('taskRelated').innerHTML='<option value="">مهمة شخصية</option>'+data.opportunities.map(o=>`<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('');dlg.showModal();return;}
    if(button.matches('[data-add-deliverable]')){const dlg=document.getElementById('deliverableModal');const f=document.getElementById('addDeliverableForm');f.reset();f.elements.deliverabledate.value=isoAfter(3);f.elements.reminder.checked=true;document.getElementById('deliverableRelated').innerHTML='<option value="">غير مرتبطة</option>'+data.opportunities.map(o=>`<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('');dlg.showModal();return;}
    if(button.matches('[data-close-task]')){document.getElementById('taskModal').close();return;}
    if(button.matches('[data-close-deliverable]')){document.getElementById('deliverableModal').close();return;}
    if(button.matches('[data-task-toggle]')){const t=data.tasks.find(x=>x.id===button.dataset.taskToggle);if(t){t.done=!t.done;record(`${t.done?'اكتملت المهمة':'أُعيد فتح المهمة'}: ${t.name}`);save();render();showToast(t.done?'رائع! ظهرت المهمة مكتملة في المحاكاة.':'أُعيد فتح المهمة.');}return;}
    if(button.matches('[data-deliv-reminder]')){const d=data.deliverables.find(x=>x.id===button.dataset.delivReminder);if(d){d.reminder=!d.reminder;record(`${d.reminder?'فُعّل':'أُوقف'} تنبيه التسليمة: ${d.name}`);save();render();showToast(d.reminder?'سيظهر تذكير التسليمة ضمن أولويات الصفحة الرئيسية عندما يقترب موعدها.':'توقف تذكير التسليمة داخل اللوحة.');}return;}
    if(button.matches('[data-plan-clear]')){const o=data.opportunities.find(x=>x.id===data.selectedOpp);if(o){data.planDraft={id:o.id,kind:data.chosenPlan,days:Object.fromEntries(weekdays.map(d=>[d,0]))};save();render();}return;}
    if(button.matches('[data-plan-step]')){const o=data.opportunities.find(x=>x.id===data.selectedOpp);if(o){const p=ensureDraft(o);const day=button.dataset.day;const dir=button.dataset.planStep==='up'?1:-1;const current=Number(p.days[day]||0);p.days[day]=Math.max(0, Math.min(Number(o.hours), current+dir));save();render();}return;}
    if(button.matches('[data-save-plan]')){const o=data.opportunities.find(x=>x.id===data.selectedOpp);if(o&&data.planDraft&&data.planDraft.id===o.id&&planSum(data.planDraft)===o.hours){data.savedPlans[o.id]=JSON.parse(JSON.stringify(data.planDraft));const updated=!!data.deadlineShifted[o.id];data.deadlineShifted[o.id]=false;record(`${updated?'حُفظت خطة محدثة بعد تغيير الموعد':'حُفظت خطة تجريبية'} لفرصة ${o.name}`);save();render();showToast('تم حفظ توزيع الساعات في النسخة التجريبية.');}else showToast('تأكد أن مجموع ساعات الخطة يساوي ساعات الفرصة.');return;}
    if(button.matches('[data-detail]')){openDetail(button.dataset.detail);return;}
    if(button.matches('[data-source-sync]')){const src=data.sources.find(x=>x.id===button.dataset.sourceSync);if(src){if(!src.connected){showToast('فعّل المصدر أولًا قبل المزامنة التجريبية.');return;}src.lastSync='الآن';record(`تمت مزامنة مصدر ${src.name} تجريبيًا`);save();render();showToast('تم تحديث وقت المزامنة الافتراضية؛ لم يُستخدم أي بريد حقيقي.');}return;}
    if(button.matches('[data-source-toggle]')){const src=data.sources.find(x=>x.id===button.dataset.sourceToggle);if(src){src.connected=!src.connected;record(`${src.connected?'أعيد تفعيل':'أوقف'} المصدر ${src.name}`);save();render();showToast(src.connected?'تمت إعادة تفعيل المصدر.':'تم إيقاف هذا المصدر في التجربة.');}return;}
    if(button.matches('[data-sim-change]')){if(simulateDeadlineShift(button.dataset.simChange)){navigate('detail');showToast('تمت محاكاة تغيير موعد، ويفضَّل إعادة فحص الخطة.');}return;}
    if(button.matches('[data-lab-plan]')){ labState.plan=button.dataset.labPlan;updateLabView();return;}
    if(button.matches('[data-add]'))return openModal();
    if(button.matches('[data-filter]')){filter=button.dataset.filter;return render();}
    if(button.matches('[data-analyze]'))return analysisFor(button.dataset.analyze);
    if(button.matches('[data-plan]')){data.chosenPlan=button.dataset.plan;const current=data.opportunities.find(o=>o.id===data.selectedOpp);if(current)data.planDraft={id:current.id,kind:data.chosenPlan,days:planDays(current,data.chosenPlan)};save();return render();}
    if(button.matches('[data-apply]')){const o=data.opportunities.find(x=>x.id===button.dataset.apply);if(o){o.status='تم التقديم';record(`تم تقديم طلب ${o.name} (محاكاة)`);save();render();showToast('تم تسجيل حالة التقديم تجريبيًا ✦');}return;}
    if(button.matches('[data-accept]')){const o=data.opportunities.find(x=>x.id===button.dataset.accept);if(o){if(data.planDraft&&data.planDraft.id===o.id&&planSum(data.planDraft)!==Number(o.hours)){showToast('وزّع ساعات الخطة بما يساوي ساعات الفرصة قبل الاعتماد.');return;}o.status='تم القبول';if(data.planDraft&&data.planDraft.id===o.id&&planSum(data.planDraft)===o.hours)data.savedPlans[o.id]=JSON.parse(JSON.stringify(data.planDraft));record(`اعتُمد التزام ${o.name} ضمن المحاكاة`);lastAnalysis=null;save();navigate('calendar');showToast(`أُضيفت «${o.name}» إلى الجدول التجريبي وفق اختيارك.`);}return;}
    if(button.matches('[data-defer]')){const o=data.opportunities.find(x=>x.id===button.dataset.defer);if(o){o.status='مؤجلة';record(`تأجلت فرصة ${o.name}`);lastAnalysis=null;save();navigate('opportunities');showToast('تم تأجيل الفرصة. القرار دائمًا لك.');}return;}
    if(button.matches('[data-process]')){
      const m=data.messages.find(x=>x.id===button.dataset.process);
      if(!m||m.processed)return;
      if(m.type==='new')return openExtractionReview(m);
      m.processed=true;
      if(m.type==='accept'){
        const o=data.opportunities.find(x=>x.id===m.oppId);
        if(o){o.status='تم القبول';record(`تحدّثت حالة ${o.name} إلى تم القبول`);}
      }
      save();render();showToast('تم تحديث المعلومات من الرسالة الافتراضية.');return;
    }
    if(button.id==='runAnalysis'){const select=document.getElementById('analyzeSelect');const cap=document.getElementById('capacityInput');const n=Number(cap?.value);if(!Number.isFinite(n)||n<1||n>168){showToast('حدد السعة بين 1 و168 ساعة أسبوعيًا.');cap?.focus();return;}data.capacity=n;data.selectedOpp=select.value;data.chosenPlan='متوازنة';data.planDraft=null;const o=data.opportunities.find(x=>x.id===data.selectedOpp);if(o){lastAnalysis=buildAnalysis(o);save();render();showToast('اكتمل التحليل التجريبي — راجع أكثر من خطة.');}return;}
    if(button.id==='resetDemo'){if(window.confirm('إعادة جميع الفرص والرسائل والالتزامات إلى بيانات العرض الأصلية؟')){data=seed();lastAnalysis=null;save();navigate('dashboard');showToast('تمت استعادة بيانات العرض الافتراضية.');}return;}
    if(button.id==='closeModal'||button.id==='cancelModal')return closeModal();
  });
  document.addEventListener('change',(e)=>{if(e.target.matches('[data-status-change]')){const o=data.opportunities.find(x=>x.id===e.target.dataset.statusChange);if(o){o.status=e.target.value;record(`تغيرت حالة ${o.name} إلى ${o.status} (محاكاة)`);save();render();showToast('تم تحديث حالة الطلب؛ راجع لوحة التحكم والجدول.');}return;}if(e.target.matches('[data-deliv-status]')){const d=data.deliverables.find(x=>x.id===e.target.dataset.delivStatus);if(d){d.status=e.target.value;record(`تغيرت حالة التسليمة ${d.name} إلى ${d.status}`);save();render();showToast('تم تحديث حالة التسليمة.');}return;}if(e.target.matches('[data-plan-day]')){const day=e.target.dataset.planDay;const n=Number(e.target.value);if(!Number.isInteger(n)||n<0||n>60){showToast('اكتب عدد ساعات صحيحًا بين 0 و60.');return;}const o=data.opportunities.find(x=>x.id===data.selectedOpp);if(o){const p=ensureDraft(o);p.days[day]=n;save();render();}return;}if(e.target.id==='analyzeSelect'){data.selectedOpp=e.target.value;data.selectedOppDetail=e.target.value;data.planDraft=null;lastAnalysis=null;save();render();}});
  document.addEventListener('submit',(e)=>{if(e.target && e.target.id==='dashboardGoalsForm'){e.preventDefault();const fd=new FormData(e.target);const focus=String(fd.get('focus')||data.goals.focus);const priority=String(fd.get('priority')||data.goals.priority);const workStyle=String(fd.get('workStyle')||data.goals.workStyle);const cap=Number(fd.get('capacity')||data.capacity);if(!Number.isFinite(cap)||cap<1||cap>168){showToast('أدخل سعة أسبوعية صحيحة بين 1 و168 ساعة.');return;}data.goals={...data.goals,focus,priority,workStyle};data.capacity=cap;record('تم تحديث أهداف المستخدم وتفضيلاته');save();navigate('dashboard');showToast('تم تحديث الأهداف والسعة الأسبوعية.');}});
  document.getElementById('addOpportunityForm').addEventListener('submit',(e)=>{e.preventDefault();const f=e.currentTarget;const fd=new FormData(f);const name=String(fd.get('name')||'').trim(),provider=String(fd.get('provider')||'').trim(),hours=Number(fd.get('hours')),day=String(fd.get('day')),type=String(fd.get('type')),deadline=String(fd.get('deadline'));if(!name||!provider||!(hours>=1&&hours<=60)||!weekdays.includes(day)||!/^\d{4}-\d{2}-\d{2}$/.test(deadline)){showToast('راجع بيانات الفرصة المدخلة.');return;}const id=`u${Date.now()}`;data.opportunities.unshift({id,name,provider,hours,day,type,deadline,status:'مقترحة'});data.selectedOpp=id;record(`أُضيفت فرصة ${name} إلى قائمة الفرص`);lastAnalysis=null;save();closeModal();filter='الكل';navigate('opportunities');showToast('أُضيفت الفرصة. يمكنك تحليل ملاءمتها الآن ✦');});
  document.getElementById('addTaskForm').addEventListener('submit',(e)=>{e.preventDefault();const f=e.currentTarget,fd=new FormData(f);const name=String(fd.get('taskname')||'').trim(),deadline=String(fd.get('taskdate')||''),related=String(fd.get('related')||'');if(!name||!/^[\d-]+$/.test(deadline)||deadline.length!==10){showToast('أكمل بيانات المهمة أولًا.');return;}data.tasks.push({id:`t${Date.now()}`,name,deadline,related,done:false});record(`أُضيفت مهمة ${name}`);save();document.getElementById('taskModal').close();navigate('calendar');showToast('تمت إضافة المهمة إلى جدولك التجريبي.');});

  const siteSupportForm = document.getElementById('siteSupportForm');
  if(siteSupportForm){siteSupportForm.addEventListener('submit',(e)=>{e.preventDefault();const fd=new FormData(e.currentTarget);const type=String(fd.get('type')||'اقتراح تطوير');const contact=String(fd.get('contact')||'').trim();const message=String(fd.get('message')||'').trim();if(!message){showToast('اكتب الملاحظة أولًا.');return;}submitSupport({type,contact,message,source:'من الصفحة التعريفية'});e.currentTarget.reset();showToast('حُفظت الملاحظة في هذه التجربة فقط، ولم تُرسل لأي جهة.');});}
  document.addEventListener('submit',(e)=>{if(e.target && e.target.id==='supportInlineForm'){e.preventDefault();const fd=new FormData(e.target);const type=String(fd.get('type')||'اقتراح تطوير');const contact=String(fd.get('contact')||'').trim();const message=String(fd.get('message')||'').trim();if(!message){showToast('اكتب تفاصيل الرسالة أولًا.');return;}submitSupport({type,contact,message,source:'من داخل مَثاب'});e.target.reset();navigate('support');showToast('حُفظت الرسالة داخل المتصفح؛ لم تُرسل إلى فريق دعم حقيقي.');}});
  document.getElementById('addDeliverableForm').addEventListener('submit',(e)=>{e.preventDefault();const f=e.currentTarget,fd=new FormData(f);const name=String(fd.get('deliverablename')||'').trim(),deadline=String(fd.get('deliverabledate')||''),related=String(fd.get('related')||''),status=String(fd.get('status')||'لم يبدأ'),reminder=fd.get('reminder')!==null;if(!name||!/^[\d-]+$/.test(deadline)||deadline.length!==10){showToast('أكمل بيانات التسليمة أولًا.');return;}data.deliverables.push({id:`d${Date.now()}`,name,deadline,related,status,reminder,source:'إضافة يدوية'});record(`أُضيفت تسليمة ${name}`);save();document.getElementById('deliverableModal').close();navigate('calendar');showToast('تمت إضافة التسليمة إلى قائمة المتابعة.');});
  document.getElementById('year').textContent=new Date().getFullYear();
  // Open the app directly with a URL fragment: index.html#demo
  window.addEventListener('scroll', hideTooltip, {passive:true});
  window.addEventListener('resize', hideTooltip);
  if(location.hash==='#demo')openApp();
})();
