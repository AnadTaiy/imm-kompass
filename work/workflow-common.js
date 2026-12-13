/* Shared workflow helpers; independent of the historical journal view. */
function orderedLrps(){return state.lrps;}
async function copyText(text,success){try{await navigator.clipboard.writeText(text);toast(success);}catch{const area=document.createElement('textarea');area.value=text;document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();toast(ok?success:'Kopiering ble blokkert. Marker teksten i forhåndsvisningen.');}}

function showModalSaveError(){const body=document.querySelector('#modal .modalbody');if(!body)return;let el=body.querySelector('[data-modal-save-error]');if(!el){el=document.createElement('p');el.className='notice sectiongap';el.dataset.modalSaveError='';el.setAttribute('role','alert');body.prepend(el);}el.textContent=saveError;el.scrollIntoView({block:'nearest'});}
