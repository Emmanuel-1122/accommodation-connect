/* USTED Accommodation Connect - shared scripts for index, hostel and hall booking pages.
   All records and payment/room allocation actions are demonstrations only. */
(() => {
  const $ = id => document.getElementById(id);
  const money = amount => 'GH₵' + Number(amount).toLocaleString('en-GH',{minimumFractionDigits:2,maximumFractionDigits:2});
  const setMessage = (el, type, message) => { if(!el)return; el.className = (el.className.split(' ')[0] || 'result-message') + ' ' + type; el.textContent = message; };

  // Shared mobile navigation and footer year.
  const menuToggle = $('menuToggle'), mainNav = $('mainNav');
  if(menuToggle && mainNav){
    menuToggle.addEventListener('click',()=>{const open=mainNav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));});
    mainNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mainNav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');}));
  }
  if($('year')) $('year').textContent = new Date().getFullYear();

  // INDEX PAGE: admission-number lookup with illustrative hall capacity data.
  const availabilityForm = $('availabilityForm');
  if(availabilityForm){
    const demoStudents = {
      USTED001:{name:'Demo Student 001',hall:'Opoku Ware Hall'},
      USTED002:{name:'Demo Student 002',hall:'Atwima Hall'},
      USTED003:{name:'Demo Student 003',hall:'Autonomy Hall'}
    };
    const hallStatus = {
      'Opoku Ware Hall':{capacity:100,occupied:100,page:'hall-booking.html'},
      'Atwima Hall':{capacity:120,occupied:90,page:'hall-booking.html'},
      'Autonomy Hall':{capacity:80,occupied:80,page:'hall-booking.html'}
    };
    availabilityForm.addEventListener('submit',event=>{
      event.preventDefault();
      const id = ($('admissionNumber')?.value || '').trim().toUpperCase();
      const result = $('availabilityResult');
      const student = demoStudents[id];
      if(!student){setMessage(result,'error','Admission number not found in the demonstration records. Your hall allocation cannot be verified here. Please check your ID or contact Student Affairs.');return;}
      const hall = hallStatus[student.hall], spaces = hall.capacity-hall.occupied;
      if(spaces>0){
        setMessage(result,'success',`${student.name}: your allocated hall is ${student.hall}. The sample records show ${spaces} available space(s). Official availability must be confirmed by the university.`);
        if($('bookingTitle')) $('bookingTitle').textContent = `${student.hall} — Hall Booking`;
        if($('bookingDescription')) $('bookingDescription').textContent = 'Continue to the hall booking page to review the demonstration booking process.';
        if($('roomListings')) $('roomListings').innerHTML = `<a class="button" href="${hall.page}">Continue to Hall Booking</a>`;
      } else {
        setMessage(result,'warning',`${student.name}: your allocated hall is ${student.hall}. It is shown as FULL in the sample records. You may explore private hostel alternatives. This does not change your university hall allocation.`);
        if($('bookingTitle')) $('bookingTitle').textContent = 'Private Hostel Alternatives';
        if($('bookingDescription')) $('bookingDescription').textContent = 'Browse gender-specific private hostels and compare room prices.';
        if($('roomListings')) $('roomListings').innerHTML = '<a class="button" href="hostel.html">Explore Private Hostels</a>';
      }
      $('bookingPanel')?.scrollIntoView({behavior:'smooth',block:'nearest'});
    });
  }

  // HOSTEL PAGE: filter, room pricing and reservation request modal.
  const hostelGrid = $('hostelGrid');
  if(hostelGrid){
    const hostels = [
      {name:'Campus View Hostel',gender:'Male',location:'Near campus',facilities:'Wi-Fi, water, security, with bathroom',rooms:{single:6000,double:5400,triple:4500,quad:3600},available: true},
      {name:'Peaceful Stay Hostel',gender:'Female',location:'Kumasi',facilities:'Water, study area, security, with bathroom',rooms:{single:5500,double:4500,triple:3700,quad:3200},available:true},
      {name:'Student Haven Hostel',gender:'Male',location:'Campus vicinity',facilities:'Wi-Fi, kitchenette, security, with bathroom',rooms:{single:5200,double:4600,triple:3850,quad:3450},available:true},
      {name:'Royal Comfort Hostel',gender:'Female',location:'Kumasi',facilities:'Water, furnished rooms, security, with bathroom',rooms:{single:6500,double:5700,triple:4000,quad:3500},available:true},
      {name:'Unity Lodge',gender:'Male',location:'Near public transport',facilities:'Study space, water, security, with bathroom',rooms:{single:6000,double:5400,triple:4500,quad:3600},available:true},
      {name:'Garden Court Hostel',gender:'Female',location:'Kumasi',facilities:'Laundry area, water, security, with bathroom',rooms:{single:6100,double:5400,triple:4150,quad:3750},available:true}
    ];
    const genderFilter=$('genderFilter'), roomFilter=$('roomFilter');
    let selected = null;
    const roomLabel={single:'Single room',double:'Two in a room',triple:'Three in a room',quad:'Four in a room'};
    const renderHostels=()=>{
      const gender=genderFilter?.value||'all', room=roomFilter?.value||'double';
      const filtered=hostels.filter(h=>gender==='all'||h.gender===gender);
      hostelGrid.innerHTML=filtered.map((h)=>{
        const index=hostels.indexOf(h), price=h.rooms[room];
        return `<article class="hostel-card"><div class="hostel-photo" aria-hidden="true">⌂</div><div class="hostel-content"><span class="tag">${h.gender} students</span><h3>${h.name}</h3><p>⌖ ${h.location}</p><p>${h.facilities}</p><p>Room: ${roomLabel[room]}</p><div class="price">${money(price)}</div><p class="small">Accommodation price for the displayed period</p><button class="button select-hostel" type="button" data-index="${index}" data-room="${room}">Select this room</button></div></article>`;
      }).join('');
      hostelGrid.querySelectorAll('.select-hostel').forEach(btn=>btn.addEventListener('click',()=>openReservation(hostels[Number(btn.dataset.index)],btn.dataset.room)));
    };
    const modal=$('bookingModal'), close=$('closeModal'), form=$('bookingForm');
    function openReservation(hostel,room){
      selected={hostel,room,price:hostel.rooms[room]};
      $('bookingSummary').innerHTML=`<div class="booking-summary-box"><p><b>${hostel.name}</b> · ${hostel.gender} students</p><p>${roomLabel[room]}</p><p>Accommodation: <b>${money(selected.price)}</b></p><p>Reservation fee: <b>GH₵50.00</b></p><p>Total displayed: <b>${money(selected.price+50)}</b></p></div>`;
      $('bookingFeedback').textContent='';form.reset();$('studentGender').value=hostel.gender;
      modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';$('studentName').focus();
    }
    function closeReservation(){modal.setAttribute('aria-hidden','true');document.body.style.overflow='';}
    close?.addEventListener('click',closeReservation);
    modal?.addEventListener('click',e=>{if(e.target===modal)closeReservation();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal?.getAttribute('aria-hidden')==='false')closeReservation();});
    form?.addEventListener('submit',e=>{
      e.preventDefault();if(!selected||!form.reportValidity())return;
      const reference='USTED-HST-'+Math.random().toString(36).slice(2,8).toUpperCase();
      const request={reference,student:$('studentName').value.trim(),gender:$('studentGender').value,phone:$('studentPhone').value.trim(),email:$('studentEmail').value.trim(),hostel:selected.hostel.name,room:roomLabel[selected.room],amount:selected.price+50,createdAt:new Date().toISOString()};
      const requests=JSON.parse(localStorage.getItem('usted_hostel_demo_requests')||'[]');requests.push(request);localStorage.setItem('usted_hostel_demo_requests',JSON.stringify(requests));
      setMessage($('bookingFeedback'),'success',`Reservation request prepared. Reference: ${reference}. Total displayed: ${money(request.amount)}. No payment has been taken and no room is confirmed until the hostel verifies availability.`);
      form.querySelector('button[type="submit"]').disabled=true;
    });
    genderFilter?.addEventListener('change',renderHostels);roomFilter?.addEventListener('change',renderHostels);renderHostels();
  }

  // HALL BOOKING PAGE: retain the supplied room booking demonstration flow.
  if($('studentForm')) initHallBooking($,money,setMessage);

  function initHallBooking($,money,setMessage){
    const BOOKING_FEE=100, ROOMS_PER_HALL_CATEGORY=25;
    let student=null, booking=null;
    $('feeDisplay').textContent=money(BOOKING_FEE);$('summaryFee').textContent=money(BOOKING_FEE);
    $('studentForm').addEventListener('submit',event=>{
      event.preventDefault();
      student={name:$('fullName').value.trim(),id:$('studentId').value.trim(),hall:$('hall').value,gender:$('gender').value,phone:$('phone').value.trim(),email:$('email').value.trim()};
      if(!student.name||!student.id||!student.hall||!student.gender||!student.phone||!student.email)return;
      setMessage($('availabilityMessage'),'success',`Details captured for ${student.name}. The demo will show the ${student.gender.toLowerCase()} room category in ${student.hall}. A live system must verify your student ID against official university records before you continue.`);
      $('roomCategoryText').textContent=student.gender;$('summaryHall').textContent=student.hall;$('summaryGender').textContent=student.gender;
      $('roomSection').classList.remove('hidden');$('confirmationSection').classList.add('hidden');$('roomSection').scrollIntoView({behavior:'smooth',block:'start'});
    });
    $('payButton').addEventListener('click',()=>{if(!student)return;$('modalPaymentAmount').textContent=money(BOOKING_FEE);$('confirm-payment-btn').textContent=`Authorize ${money(BOOKING_FEE)}`;$('pay-account-input').value=student.phone;$('modalPaymentMessage').textContent='';updatePaymentChannelUI();$('paymentModal').classList.remove('hidden');});
    $('cancel-payment-btn').addEventListener('click',closePaymentModal);$('confirm-payment-btn').addEventListener('click',processSimulatedPayment);
    document.querySelectorAll('input[name="payMethod"]').forEach(input=>input.addEventListener('change',updatePaymentChannelUI));
    function updatePaymentChannelUI(){const method=document.querySelector('input[name="payMethod"]:checked')?.value||'MTN MoMo';const label=$('pay-account-label'),input=$('pay-account-input');if(method==='Visa / Mastercard'){label.textContent='Card number (demo only)';input.placeholder='Enter a test card number';input.value='';input.inputMode='numeric';}else{label.textContent='Mobile Money Number';input.placeholder='e.g. 024 123 4567';input.inputMode='tel';if(!input.value)input.value=student?.phone||'';}}
    function closePaymentModal(){$('paymentModal').classList.add('hidden');}
    $('paymentModal').addEventListener('click',e=>{if(e.target===$('paymentModal'))closePaymentModal();});
    function toast(message){$('toast-banner').textContent=message;$('toast-banner').classList.remove('hidden');setTimeout(()=>$('toast-banner').classList.add('hidden'),3500);}
    function processSimulatedPayment(){
      if(!student)return;const method=document.querySelector('input[name="payMethod"]:checked')?.value,account=$('pay-account-input').value.trim();
      if(!account){$('modalPaymentMessage').textContent=method==='Visa / Mastercard'?'Please enter a demo card number.':'Please enter your mobile money number.';return;}
      const button=$('confirm-payment-btn');button.disabled=true;button.textContent='Processing…';
      setTimeout(()=>{
        const key=`usted_demo_${student.hall}_${student.gender}`,next=Number(localStorage.getItem(key)||'1');
        if(next>ROOMS_PER_HALL_CATEGORY){setMessage($('paymentMessage'),'warning','No demonstration rooms are left in this category. Please contact the accommodation office.');button.disabled=false;button.textContent=`Authorize ${money(BOOKING_FEE)}`;closePaymentModal();return;}
        localStorage.setItem(key,String(next+1));const hallCode=student.hall==='Atwima Hall'?'ATW':student.hall==='Opoku Ware Hall'?'OWH':'AUT',genderCode=student.gender==='Male'?'M':'F';
        const room=`${hallCode}-${genderCode}-${String(next).padStart(3,'0')}`,reference='USTED-'+Math.random().toString(36).slice(2,8).toUpperCase();booking={room,reference,paymentMethod:method};
        setMessage($('paymentMessage'),'success',`Demo payment of ${money(BOOKING_FEE)} via ${method} marked as successful. A demonstration room has been allocated.`);
        $('allocatedRoom').textContent=room;$('confirmationText').textContent=`${student.name}, your ${student.gender.toLowerCase()} room in ${student.hall} has been allocated in this demonstration. Each room accommodates four students and has a shared washroom.`;$('bookingReference').textContent=reference;$('messagePreview').textContent=notificationText();$('confirmationSection').classList.remove('hidden');
        button.disabled=false;button.textContent=`Authorize ${money(BOOKING_FEE)}`;closePaymentModal();toast('Demo payment successful. A sample room has been allocated.');$('confirmationSection').scrollIntoView({behavior:'smooth',block:'start'});
      },650);
    }
    function notificationText(){return `USTED HALL BOOKING CONFIRMATION\nStudent: ${student.name}\nStudent ID: ${student.id}\nHall: ${student.hall}\nRoom category: ${student.gender}\nAllocated room: ${booking.room}\nRoom capacity: 4 students\nWashroom: Shared\nBooking reference: ${booking.reference}\nBooking fee: ${money(BOOKING_FEE)}\nPayment method: ${booking.paymentMethod||'Demo'}\nPlease keep this message for your records.`;}
    $('emailButton').addEventListener('click',()=>{if(!booking)return;const subject=encodeURIComponent('USTED Hall Room Booking Confirmation'),body=encodeURIComponent(notificationText());window.location.href=`mailto:${encodeURIComponent(student.email)}?subject=${subject}&body=${body}`;setMessage($('notificationMessage'),'success','Your email app should open with the room confirmation pre-filled. Press Send in that app to deliver it.');});
    $('smsButton').addEventListener('click',()=>{if(!booking)return;const body=encodeURIComponent(`USTED: Your allocated room is ${booking.room} (${student.hall}, ${student.gender}). Capacity: 4 students; shared washroom. Ref: ${booking.reference}.`);window.location.href=`sms:${student.phone}?body=${body}`;setMessage($('notificationMessage'),'success','Your messaging app should open with the room confirmation pre-filled. Press Send in that app to deliver it.');});
    $('copyButton').addEventListener('click',async()=>{if(!booking)return;try{await navigator.clipboard.writeText(notificationText());setMessage($('notificationMessage'),'success','Confirmation message copied.');}catch(e){setMessage($('notificationMessage'),'warning','Clipboard access was blocked. Select and copy the message shown above.');}});
  }
})();
