import "./style.css";

document.querySelector("#app").innerHTML = `
  <main style="font-family: Arial, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background-color: #121212; color: #fff;">
    <div style="background: #1e1e1e; padding: 30px; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.5); text-align: center; max-width: 500px; width: 100%;">
      <h1 style="color: #4CAF50; margin-bottom: 20px;">Center Maq</h1>
      <p id="status" style="font-size: 18px; margin: 0;">A carregar status da API...</p>
    </div>
  </main>
`;

async function checkApiStatus() {
  const statusElement = document.querySelector("#status");
  try {
const response = await fetch("http://127.0.0.1:3000/api/health");
    const data = await response.json();
    
    if (data.status === "ok") {
      statusElement.innerHTML = `Status da API: <strong style="color: #4CAF50;">ok</strong>`;
    } else {
      statusElement.innerHTML = `Status da API: <strong style="color: #ff9800;">iniciando...</strong>`;
    }
  } catch (error) {
    statusElement.innerHTML = `Status da API: <strong style="color: #f44336;">Erro ao conectar na porta 3000</strong>`;
  }
}

checkApiStatus();
