const menuButton=document.querySelector('.menu-toggle');const nav=document.querySelector('.main-nav');
menuButton?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close navigation':'Open navigation')});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton?.setAttribute('aria-expanded','false')}));
const featureContent={
 people:{n:'01 / DISCOVER',title:'People who share your interests.',copy:'Explore people through the hobbies and interests that bring you together. Start with a shared interest and take the first step towards a connection.',tag:'FIND YOUR CIRCLE',image:'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=85',alt:'A group of friends outdoors'},
 activities:{n:'02 / ACTIVITIES',title:'Find a plan or create your own.',copy:'Browse activities that interest you, join a plan or create an activity of your own and bring people together around it.',tag:'MAKE A PLAN',image:'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1000&q=85',alt:'Basketball court ready for a game'},
 communities:{n:'03 / COMMUNITIES',title:'Be part of something you enjoy.',copy:'Discover and join communities built around shared interests. Keep up with your circle and find more reasons to take part.',tag:'YOUR CIRCLE',image:'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=85',alt:'Friends sharing a meal'},
 tracking:{n:'04 / TRACKING',title:'Keep a record of your activity.',copy:'Start a live activity track or log a session afterwards. FORAY gives you a place to record the activities you take part in.',tag:'KEEP MOVING',image:'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1000&q=85',alt:'Runner on an outdoor path'},
 connect:{n:'05 / CONNECTION',title:'Keep the conversation going.',copy:'Stay connected with your people through the app’s connection and chat experiences, and keep the next plan moving.',tag:'STAY CONNECTED',image:'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1000&q=85',alt:'Friends enjoying time together'}
};
const tabs=[...document.querySelectorAll('.feature-tab')];const panel=document.querySelector('#feature-detail');
tabs.forEach(tab=>tab.addEventListener('click',()=>{tabs.forEach(t=>{t.classList.remove('active');t.setAttribute('aria-selected','false')});tab.classList.add('active');tab.setAttribute('aria-selected','true');const d=featureContent[tab.dataset.feature];panel.innerHTML=`<div class="feature-visual"><img src="${d.image}" alt="${d.alt}"><span class="visual-tag">${d.tag}</span></div><div class="feature-description"><span class="detail-number">${d.n}</span><h3>${d.title}</h3><p>${d.copy}</p></div>`}));
document.querySelector('#year').textContent=new Date().getFullYear();
const iosModal=document.querySelector('#ios-modal');
const iosForm=document.querySelector('#ios-signup');
const iosNote=document.querySelector('#ios-form-note');
const openIosSignup=()=>{iosModal.classList.add('open');iosModal.setAttribute('aria-hidden','false');document.querySelector('#ios-email').focus()};
const closeIosSignup=()=>{iosModal.classList.remove('open');iosModal.setAttribute('aria-hidden','true')};
document.querySelectorAll('.ios-open').forEach(button=>button.addEventListener('click',openIosSignup));
document.querySelector('.ios-close')?.addEventListener('click',closeIosSignup);
iosModal?.addEventListener('click',event=>{if(event.target===iosModal)closeIosSignup()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&iosModal?.classList.contains('open'))closeIosSignup()});
iosForm?.addEventListener('submit',async event=>{
  event.preventDefault();
  const email=document.querySelector('#ios-email').value.trim().toLowerCase();
  const submit=iosForm.querySelector('button[type="submit"]');
  if(!email)return;
  submit.disabled=true;iosNote.classList.remove('error');iosNote.textContent='Adding your email…';
  try{
    const config=window.FORAY_CONFIG;
    if(!config?.supabaseUrl||!config?.supabaseAnonKey)throw new Error('Email updates are temporarily unavailable. Please try again soon.');
    const headers={'Content-Type':'application/json',apikey:config.supabaseAnonKey,Prefer:'return=minimal'};
    if(!config.supabaseAnonKey.startsWith('sb_publishable_'))headers.Authorization=`Bearer ${config.supabaseAnonKey}`;
    const response=await fetch(`${config.supabaseUrl}/rest/v1/ios_launch_signups`,{
      method:'POST',
      headers,
      body:JSON.stringify({email})
    });
    if(response.status===409){iosNote.textContent='You’re already on the list. We’ll email you when FORAY launches on iOS.';iosForm.reset();return}
    if(!response.ok)throw new Error(response.status===404||response.status===401||response.status===403?'The iOS update list is being set up. Please try again soon.':'Could not save your email. Please try again.');
    iosNote.textContent='You’re on the list. We’ll email you when FORAY launches on iOS.';
    iosForm.reset();
  }catch(error){iosNote.textContent=error.message||'Could not save your email. Please try again.';iosNote.classList.add('error')}
  finally{submit.disabled=false}
});
