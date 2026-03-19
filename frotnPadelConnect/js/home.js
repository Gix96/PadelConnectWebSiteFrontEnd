document.addEventListener('DOMContentLoaded', () => {
    const userData = JSON.parse(sessionStorage.getItem('user'));

    if (!userData) {
        window.location.href = 'index.html';
        return;
    }

    // Usiamo l'Optional Chaining o un controllo IF
    const nomeElem = document.getElementById('userName');
    const certElem = document.getElementById('idCertificatoDisp');
    const avatarElem = document.getElementById('userAvatar');

    if (nomeElem) nomeElem.textContent = userData.nomeCompleto;
    
    // Questo risolve il tuo errore specifico:
    if (certElem) {
        // Se nel login abbiamo salvato l'oggetto certificato completo:
        certElem.textContent = userData.infoCertificato ? userData.infoCertificato.codiceMedico : 'N/A';
    }

    if (avatarElem) {
        avatarElem.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.nomeCompleto)}&background=FAB95B&color=1A3263`;
    }
});

    // Logica Single Page per mostrare le sezioni
    function showSection(sectionId) {
        // Nascondi tutte le sezioni
        document.querySelectorAll('.dynamic-section').forEach(section => {
            section.classList.add('d-none');
        });
        
        // Rimuovi classe active da tutti i bottoni
        document.querySelectorAll('.nav-link').forEach(btn => {
            btn.classList.remove('active');
        });

        // Mostra sezione selezionata
        document.getElementById('section-' + sectionId).classList.remove('d-none');
        
        // Attiva il bottone corrispondente
        document.getElementById('btn-' + sectionId).classList.add('active');
    }

    function logout() {
        sessionStorage.clear();
        window.location.href = 'index.html';
    }
    // Funzione per caricare i campi dal DB
async function caricaCampi() {
    const container = document.getElementById('campi-container');
    
    try {
        const response = await fetch('http://localhost:8080/api/campi');
        const campi = await response.json();
        
        container.innerHTML = ''; // Pulisce il loader

        campi.forEach(campo => {
            // Definiamo il badge per coperto/scoperto
            const tipoBadge = campo.coperto 
                ? '<span class="badge bg-primary"><i class="bi bi-house-door-fill me-1"></i>Coperto</span>' 
                : '<span class="badge bg-warning text-dark"><i class="bi bi-sun-fill me-1"></i>Scoperto</span>';

            const cardHtml = `
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 border-0 shadow-sm overflow-hidden" style="border-radius: 15px;">
                        <div style="position: relative;">
                            <img src="${campo.foto}" class="card-img-top" alt="${campo.nome}" style="height: 200px; object-fit: cover;">
                            <div style="position: absolute; top: 10px; right: 10px;">
                                ${tipoBadge}
                            </div>
                        </div>
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title fw-bold" style="color: var(--dark-blue)">${campo.nome}</h5>
                            <p class="card-text small text-muted">Disponibile per match singoli e doppi.</p>
                            <button class="btn mt-auto w-100 fw-bold" style="background-color: var(--orange); color: var(--dark-blue);">
                                PRENOTA ORA
                            </button>
                        </div>
                    </div>
                </div>
            `;
            container.innerHTML += cardHtml;
        });
    } catch (error) {
        container.innerHTML = '<div class="alert alert-danger">Errore nel caricamento dei campi.</div>';
    }
}

// Modifica la funzione showSection per attivare il caricamento quando clicchi su "campi"
function showSection(sectionId) {
    document.querySelectorAll('.dynamic-section').forEach(s => s.classList.add('d-none'));
    document.querySelectorAll('.nav-link').forEach(b => b.classList.remove('active'));

    document.getElementById('section-' + sectionId).classList.remove('d-none');
    document.getElementById('btn-' + sectionId).classList.add('active');

    if(sectionId === 'campi') {
        caricaCampi();
    }
    if(sectionId === 'certificato') gestisciCertificato();
}

// Chiama caricaCampi anche all'avvio se la sezione di default è 'campi'
document.addEventListener('DOMContentLoaded', () => {
    // ... (logica di controllo sessione già presente)
    caricaCampi(); 
});
function gestisciCertificato() {
    const user = JSON.parse(sessionStorage.getItem('user'));

    // Controllo di sicurezza: l'utente ha i dati del certificato?
    if (!user || !user.codiceMedico) {
        console.error("Dati certificato mancanti nell'oggetto user");
        document.getElementById('disp-codice').textContent = "Dato non disponibile";
        document.getElementById('disp-scadenza').textContent = "Dato non disponibile";
        return; // Esce dalla funzione per evitare il crash
    }

    const scadenza = new Date(user.dataScadenza);
    const oggi = new Date();
    
    // Verifichiamo se la data è valida
    if (isNaN(scadenza.getTime())) {
        console.error("Data di scadenza non valida:", user.dataScadenza);
        return;
    }

    const isScaduto = scadenza < oggi;

    // Popolamento UI
    document.getElementById('disp-codice').textContent = user.codiceMedico;
    document.getElementById('disp-scadenza').textContent = user.dataScadenza;

    const badgeBox = document.getElementById('status-badge');
    const formRinnovo = document.getElementById('rinnovo-form-container');

    if (isScaduto) {
        badgeBox.innerHTML = '<span class="badge bg-danger p-2"><i class="bi bi-x-circle me-1"></i> SCADUTO</span>';
        formRinnovo.classList.remove('d-none');
    } else {
        badgeBox.innerHTML = '<span class="badge bg-success p-2"><i class="bi bi-check-circle me-1"></i> REGOLARE</span>';
        formRinnovo.classList.add('d-none');
    }
}

// Aggiorna il click sul form di rinnovo
document.getElementById('formRinnovo')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = JSON.parse(sessionStorage.getItem('user'));
    
    const nuovoCert = {
        codiceMedico: document.getElementById('newCodice').value,
        dataScadenza: document.getElementById('newData').value
    };

    // Chiamata PUT per aggiornare il certificato sul server
    const res = await fetch(`http://localhost:3000/certificati/${user.certificatoId}`, {
        method: 'PATCH', // Usiamo PATCH per aggiornare solo i campi inviati
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuovoCert)
    });

    if (res.ok) {
        alert("Certificato aggiornato con successo!");
        // Aggiorna la variabile di sessione locale
        user.infoCertificato.codiceMedico = nuovoCert.codiceMedico;
        user.infoCertificato.dataScadenza = nuovoCert.dataScadenza;
        sessionStorage.setItem('user', JSON.stringify(user));
        gestisciCertificato(); // Ricarica la vista
    }
});