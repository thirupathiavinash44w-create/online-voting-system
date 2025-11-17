// -------------------- Data --------------------
let candidates = JSON.parse(localStorage.getItem("candidates")) || ["Alice", "Bob", "Charlie"];
let votes = JSON.parse(localStorage.getItem("votes")) || { Alice: 0, Bob: 0, Charlie: 0 };
let votedUSNs = JSON.parse(localStorage.getItem("votedUSNs")) || [];
let voterDetails = JSON.parse(localStorage.getItem("voterDetails")) || [];

// -------------------- DOM Elements --------------------
const form = document.getElementById('voteForm');
const totalVotesDisplay = document.getElementById('totalVotes');
const adminPanel = document.getElementById('adminPanel');
const adminLogin = document.getElementById('adminLogin');
const votingSection = document.getElementById('votingSection');
const winnerDisplay = document.getElementById('winnerDisplay');
const voterDetailsList = document.getElementById('voterDetailsList');
const candidatesListDiv = document.getElementById('candidatesList');
const resultsTableBody = document.querySelector('#resultsTable tbody');
const ctx = document.getElementById('voteChart').getContext('2d');

// -------------------- Chart.js Setup --------------------
let chart = new Chart(ctx, {
  type: 'bar',
  data: {
    labels: candidates,
    datasets: [{
      label: 'Votes',
      data: candidates.map(c => votes[c] || 0),
      backgroundColor: ['#74b9ff', '#55efc4', '#fd79a8'],
      borderWidth: 1,
      borderColor: '#333',
      borderRadius: 10
    }]
  },
  options: {
    responsive: true,
    animation: {
      duration: 800,
      easing: 'easeOutBounce'
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { precision: 0 }
      }
    },
    plugins: { legend: { display: false } }
  }
});

// -------------------- Functions --------------------
function updateChart() {
  chart.data.labels = candidates;
  chart.data.datasets[0].data = candidates.map(c => votes[c] || 0);
  chart.update();
}

function updateResults() {
  const totalVotes = voterDetails.length;
  totalVotesDisplay.textContent = `Total Votes: ${totalVotes}`;
  updateTable();
  updateChart();
}

function updateVoterDetails() {
  voterDetailsList.innerHTML = '';
  if (voterDetails.length === 0) {
    voterDetailsList.innerHTML = "<li>No voters yet</li>";
    return;
  }
  for (let voter of voterDetails) {
    const li = document.createElement('li');
    li.textContent = `Name: ${voter.name}, USN: ${voter.usn}, Voted: ${voter.candidate}`;
    voterDetailsList.appendChild(li);
  }
  localStorage.setItem("voterDetails", JSON.stringify(voterDetails));
}

function renderCandidates() {
  candidatesListDiv.innerHTML = "";
  for (let cand of candidates) {
    const label = document.createElement("label");
    label.innerHTML = `<input type="radio" name="candidate" value="${cand}"> ${cand}`;
    candidatesListDiv.appendChild(label);
  }
  localStorage.setItem("candidates", JSON.stringify(candidates));
}

function updateTable() {
  resultsTableBody.innerHTML = "";
  for (let cand of candidates) {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${cand}</td><td>${votes[cand] || 0}</td>`;
    resultsTableBody.appendChild(row);
  }
}

// -------------------- Voting --------------------
form.addEventListener('submit', function(e){
  e.preventDefault();
  const name = document.getElementById('voterName').value.trim();
  const usn = document.getElementById('voterUSN').value.trim();
  const selected = document.querySelector('input[name="candidate"]:checked');

  if (!name || !usn || !selected) {
    alert("Please enter your name, USN, and select a candidate.");
    return;
  }

  if (votedUSNs.includes(usn.toLowerCase())) {
    alert("⚠ You have already voted with this Roll Number/USN!");
    return;
  }

  const candidate = selected.value;
  votes[candidate]++;
  votedUSNs.push(usn.toLowerCase());
  voterDetails.push({name, usn, candidate});

  localStorage.setItem("votes", JSON.stringify(votes));
  localStorage.setItem("votedUSNs", JSON.stringify(votedUSNs));

  updateResults();
  updateVoterDetails();
  alert(`✅ Thank you ${name} (${usn}), your vote for ${candidate} has been recorded.`);
  form.reset();
});

// -------------------- Admin Login --------------------
document.getElementById('loginBtn').addEventListener('click', function(){
  const pass = document.getElementById('adminPass').value;
  if(pass === "CSE@123"){
    adminLogin.style.display = "none";
    votingSection.style.display = "none";
    adminPanel.style.display = "block";
    updateResults();
    updateVoterDetails();
  } else {
    alert("Incorrect password!");
  }
});

// -------------------- Admin Actions --------------------
document.getElementById('updateNames').addEventListener('click', function(){
  const c1 = document.getElementById('cand1').value.trim() || candidates[0];
  const c2 = document.getElementById('cand2').value.trim() || candidates[1];
  const c3 = document.getElementById('cand3').value.trim() || candidates[2];

  candidates = [c1, c2, c3];
  votes = { [c1]:0, [c2]:0, [c3]:0 };
  votedUSNs = [];
  voterDetails = [];
  winnerDisplay.textContent = "";

  renderCandidates();
  updateResults();
  updateVoterDetails();
  alert("Candidate names updated successfully!");
});

document.getElementById('clearVotes').addEventListener('click', function(){
  if(confirm("Are you sure you want to clear all votes?")){
    votes = { [candidates[0]]:0, [candidates[1]]:0, [candidates[2]]:0 };
    votedUSNs = [];
    voterDetails = [];
    winnerDisplay.textContent = "";
    updateResults();
    updateVoterDetails();
    localStorage.clear();
    alert("All votes cleared!");
  }
});

document.getElementById('showWinner').addEventListener('click', function(){
  let maxVotes = -1;
  let winners = [];
  for (let candidate of candidates){
    if(votes[candidate] > maxVotes){
      maxVotes = votes[candidate];
      winners = [candidate];
    } else if(votes[candidate] === maxVotes){
      winners.push(candidate);
    }
  }

  if(maxVotes === 0){
    winnerDisplay.textContent = "No votes have been cast yet.";
  } else if(winners.length === 1){
    winnerDisplay.textContent = `🏆 Winner: ${winners[0]} with ${maxVotes} votes`;
  } else {
    winnerDisplay.textContent = `🏆 It's a tie between: ${winners.join(", ")} with ${maxVotes} votes each`;
  }
  updateResults();
});

// -------------------- Download Voter List --------------------
document.getElementById('downloadVoters').addEventListener('click', function () {
  if (voterDetails.length === 0) {
    alert("No voter data available to download!");
    return;
  }

  const sortedVoters = [...voterDetails].sort((a, b) => a.usn.localeCompare(b.usn));
  let csvContent = "USN,Name,Voted For\n";
  for (let v of sortedVoters) {
    csvContent += `${v.usn},${v.name},${v.candidate}\n`;
  }

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "voters_list.csv";
  link.click();
});

// -------------------- Admin Logout --------------------
document.getElementById('logout').addEventListener('click', function(){
  adminPanel.style.display = "none";
  adminLogin.style.display = "block";
  votingSection.style.display = "block";
});

// -------------------- Initialize --------------------
renderCandidates();
updateResults();
updateVoterDetails();
updateChart();

// -------------------- Live Auto Update --------------------
setInterval(() => {
  // If another tab updates localStorage, refresh chart automatically
  votes = JSON.parse(localStorage.getItem("votes")) || votes;
  updateResults();
}, 2000);
