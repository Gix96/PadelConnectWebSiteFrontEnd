document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const loader = document.getElementById('loader');
    const submitBtn = document.getElementById('submitBtn');
    const emailInput = document.getElementById('email').value;
    const passwordInput = document.getElementById('password').value;
    
    // UI: Stato di caricamento
    loader.classList.remove('d-none');
    submitBtn.disabled = true;

    try {
        // Fetch verso JSON Server con filtri email e password
        const response = await fetch('http://localhost:8080/api/giocatori/login',{
            method : 'POST',
            headers :{
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(
                {
                    email: emailInput,
                    password:passwordInput
                }
            )
        });
        if(response.ok){
            const utenteDTO= await response.json();
            sessionStorage.setItem('user',JSON.stringify(utenteDTO));
            window.location.href='home.html';
        }else if (response.status === 401) {
            // Se il backend risponde con 401 Unauthorized (il catch nel tuo Java)
            const messaggioErrore = await response.text(); 
            alert(`❌ Accesso Negato: ${messaggioErrore}`);
        } else {
            throw new Error("Errore generico dal server");
        }

    } catch (error) {
        console.error("Errore Login:", error);
        alert("⚠️ Impossibile collegarsi al server Spring Boot. Assicurati che sia attivo sulla porta 8080.");
    } finally {
        // UI: Ripristino bottone
        loader.classList.add('d-none');
        submitBtn.disabled = false;
    }
});