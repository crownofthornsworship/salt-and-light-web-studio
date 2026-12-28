const form=document.getElementById('inquiry');
form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;const data=new FormData(form);const subject=`Salt & Light Web Studio inquiry — ${data.get('type')}`;const body=`Hi Mike,\n\nMy name is ${data.get('name')}.\n\nProject: ${data.get('type')}\n\n${data.get('details')}\n\nYou can reply to me at ${data.get('email')}.`;const link=`mailto:crownofthornsworship@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;document.getElementById('form-status').hidden=false;document.getElementById('form-status').textContent='Your email app should open with the message ready. If it does not, email crownofthornsworship@gmail.com directly.';window.location.href=link});

// Preselect the service the visitor was reading when requesting a quote.
document.querySelectorAll('[data-project]').forEach(link=>link.addEventListener('click',()=>{const option=form.elements.type;if([...option.options].some(o=>o.value===link.dataset.project)){option.value=link.dataset.project}}));
const requested=new URLSearchParams(location.search).get('service');
if(requested&&[...form.elements.type.options].some(o=>o.value===requested))form.elements.type.value=requested;
