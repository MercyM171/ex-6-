$(document).ready(function(){
  $("#evaluate").click(function(){
    let amount = parseFloat($("#amount").val());
    let rent = parseFloat($("#rent").val());
    let acc = parseFloat($("#accessories").val());
    let eme = parseFloat($("#emergency").val());
    let sav = parseFloat($("#saving").val());

    if (isNaN(amount) || isNaN(rent) || isNaN(acc) || isNaN(eme) || isNaN(sav)) {
      alert("Please enter all fields correctly!");
      return;
    }

    let total = rent + acc + eme + sav;
    if (total !== 100) {
      alert("The total percentage must be exactly 100%!");
      return;
    }

    let rentVal = (amount * rent) / 100;
    let accVal = (amount * acc) / 100;
    let emeVal = (amount * eme) / 100;
    let savVal = (amount * sav) / 100;

    $("#rentAmount").text("Rs. " + rentVal.toFixed(2));
    $("#accAmount").text("Rs. " + accVal.toFixed(2));
    $("#emeAmount").text("Rs. " + emeVal.toFixed(2));
    $("#savAmount").text("Rs. " + savVal.toFixed(2));
    // enable save button and attach data to it
    const calculation = {
      total: amount,
      breakdown: {
        rent: rentVal,
        accessories: accVal,
        emergency: emeVal,
        saving: savVal
      },
      percentages: { rent, acc, eme, sav },
      createdAt: new Date().toISOString()
    };
    $("#save").prop('disabled', false).data('calculation', calculation);
  });

  // save to json-server
  $("#save").click(function(){
    const calc = $(this).data('calculation');
    if (!calc) return;
    const base = 'http://localhost:3000';
    fetch(base + '/budgets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(calc)
    })
    .then(res => {
      if (!res.ok) throw new Error('Failed to save');
      return res.json();
    })
    .then(saved => {
      alert('Saved calculation (id: ' + saved.id + ')');
      $("#save").prop('disabled', true).removeData('calculation');
      loadSavedBudgets();
    })
    .catch(err => {
      console.error(err);
      alert('Could not save calculation. Is json-server running?');
    });
  });

  // load saved budgets on start
  function loadSavedBudgets(){
    const base = 'http://localhost:3000';
    const container = $('#savedList');
    container.html('<p class="muted">Loading...</p>');
    fetch(base + '/budgets')
      .then(r => r.json())
      .then(list => {
        if (!Array.isArray(list) || list.length === 0){
          container.html('<p class="muted">No saved budgets yet.</p>');
          return;
        }
        const html = list.reverse().map(b => {
          return `<div class="saved-item"><strong>Rs. ${b.total}</strong> — ${new Date(b.createdAt).toLocaleString()}<div class="small">Rent: Rs. ${b.breakdown.rent.toFixed(2)}, Acc: Rs. ${b.breakdown.accessories.toFixed(2)}, Eme: Rs. ${b.breakdown.emergency.toFixed(2)}, Sav: Rs. ${b.breakdown.saving.toFixed(2)}</div></div>`;
        }).join('');
        container.html(html);
      })
      .catch(err => {
        console.error(err);
        container.html('<p class="muted">Could not load saved budgets (is json-server running?).</p>');
      });
  }

  loadSavedBudgets();
});
