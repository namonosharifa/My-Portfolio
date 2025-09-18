/* Theme toggle with persistence */
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('theme');
if(savedTheme){ document.body.className = savedTheme; }
function toggleTheme(){
	const isDark = document.body.classList.contains('theme-dark');
	document.body.classList.toggle('theme-dark', !isDark);
	document.body.classList.toggle('theme-light', isDark);
	localStorage.setItem('theme', document.body.className);
}
themeToggle?.addEventListener('click', toggleTheme);

/* Mobile nav */
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
navToggle?.addEventListener('click', ()=>{
	const open = navMenu.classList.toggle('open');
	navToggle.setAttribute('aria-expanded', String(open));
});

/* Typing rotating titles */
const roles = [
	'Passionate Woman in Tech',
	'Financial Analyst',
	'Web Designer',
	'Web Developer',
	'Software Developer',
	'Community Enthusiast'
];
const typingEl = document.getElementById('typing');
let roleIdx = 0, charIdx = 0, deleting = false;
function typeLoop(){
	const current = roles[roleIdx];
	typingEl.textContent = current.slice(0, charIdx);
	if(!deleting){
		if(charIdx < current.length){ charIdx++; }
		else{ deleting = true; setTimeout(typeLoop, 1100); return; }
	}else{
		if(charIdx > 0){ charIdx--; }
		else{ deleting = false; roleIdx = (roleIdx+1)%roles.length; }
	}
	const delay = deleting ? 40 : 70;
	setTimeout(typeLoop, delay);
}
if(typingEl) typeLoop();

/* Intersection Observer for reveal and skill bars */
const io = new IntersectionObserver((entries)=>{
	entries.forEach(e=>{
		if(e.isIntersecting){
			e.target.classList.add('visible');
			if(e.target.id === 'skillBars') animateSkills();
		}
	});
},{threshold:.2});

[...document.querySelectorAll('.section, .card, .service, .timeline li')]
	.forEach(el=>{ el.classList.add('reveal'); io.observe(el); });

document.getElementById('year').textContent = new Date().getFullYear();

/* Skill bars animation */
let skillsAnimated=false;
function animateSkills(){
	if(skillsAnimated) return; skillsAnimated=true;
	document.querySelectorAll('.skills .bar').forEach(bar=>{
		const val = Number(bar.dataset.value)||0;
		bar.style.setProperty('--val', 0);
		bar.classList.add('shimmer');
		let cur=0; const step = ()=>{
			cur = Math.min(val, cur+1);
			bar.style.setProperty('--val', cur);
			bar.querySelector('span').textContent = cur + '%';
			if(cur<val) requestAnimationFrame(step); else bar.classList.remove('shimmer');
		}; step();
	});
}

/* Projects filter + search */
const grid = document.getElementById('projectGrid');
const searchInput = document.getElementById('projectSearch');
const catFilter = document.getElementById('categoryFilter');
function filterProjects(){
	const q = (searchInput?.value||'').toLowerCase();
	const cat = (catFilter?.value||'all');
	[...grid.children].forEach(card=>{
		const matchText = card.textContent.toLowerCase();
		const matchCat = cat === 'all' || card.dataset.category === cat;
		const matchQuery = !q || matchText.includes(q);
		card.style.display = (matchCat && matchQuery) ? '' : 'none';
	});
}
searchInput?.addEventListener('input', filterProjects);
catFilter?.addEventListener('change', filterProjects);

/* Project modals (lazy templated) */
const modalsRoot = document.getElementById('projectModals');
function openModal(id){
	if(!modalsRoot.querySelector(`[data-id="${id}"]`)){
		const tpl = `
			<div class="modal" data-id="${id}" role="dialog" aria-modal="true">
				<div class="modal-card">
					<button class="btn small close" aria-label="Close">×</button>
					<h3>Project details — ${id}</h3>
					<p>Replace this with a rich write‑up: goals, role, impact, and links.</p>
				</div>
			</div>`;
		modalsRoot.insertAdjacentHTML('beforeend', tpl);
	}
	modalsRoot.removeAttribute('aria-hidden');
	modalsRoot.querySelector(`[data-id="${id}"]`).classList.add('open');
}
function closeModal(){
	modalsRoot.setAttribute('aria-hidden','true');
	modalsRoot.querySelectorAll('.modal').forEach(m=>m.classList.remove('open'));
}

document.addEventListener('click', (e)=>{
	const trigger = e.target.closest('[data-modal]');
	if(trigger){ e.preventDefault(); openModal(trigger.dataset.modal); }
	if(e.target.matches('.modal, .modal .close')) closeModal();
});

/* Simple carousel */
const track = document.querySelector('.carousel-track');
function slide(dir){ if(!track) return; const w = track.clientWidth; track.scrollBy({left: dir==='next'? w : -w, behavior:'smooth'}); }
document.querySelector('[data-dir="next"]')?.addEventListener('click',()=>slide('next'));
document.querySelector('[data-dir="prev"]')?.addEventListener('click',()=>slide('prev'));

/* Smooth active nav states */
const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.nav-menu a[href^="#"]')];
const activeIO = new IntersectionObserver((es)=>{
	es.forEach(entry=>{
		if(entry.isIntersecting){
			const id = entry.target.id;
			navLinks.forEach(a=>a.classList.toggle('active', a.getAttribute('href') === '#'+id));
		}
	});
},{rootMargin:'-45% 0px -45% 0px'});
sections.forEach(s=>activeIO.observe(s));

/* Contact form validation and submission */
const form = document.getElementById('contactForm');
const statusEl = document.getElementById('formStatus');
if(form){
	form.addEventListener('submit', async (e)=>{
		e.preventDefault();
		statusEl.textContent = '';
		if(!form.reportValidity()) return;
		const data = Object.fromEntries(new FormData(form).entries());
		try{
			// Replace with your email API or serverless endpoint
			await fakeSend(data);
			statusEl.textContent = 'Thanks! Your message was sent.';
			form.reset();
		}catch(err){
			statusEl.textContent = 'Sorry, something went wrong. Please try again later.';
		}
	});
}
function fakeSend(){ return new Promise(res=>setTimeout(res, 600)); }