const signUpButton = document.getElementById('signUp');
const signInButton = document.getElementById('signIn');
const container = document.getElementById('container');

signUpButton.addEventListener('click', () => {
	container.classList.add("right-panel-active");
});

signInButton.addEventListener('click', () => {
	container.classList.remove("right-panel-active");
});

document.querySelector('.sign-up-container form').addEventListener('submit', registrarUsuario);

async function registrarUsuario(event) {
	event.preventDefault();
	const nome = document.getElementById('cadNome').value;
	const email = document.getElementById('cadEmail').value;
	const senha = document.getElementById('cadSenha').value;
	const confirmarSenha = document.getElementById('cadConfirmarSenha').value;
	const salario = 0;

	if (senha !== confirmarSenha) {
		alert("As senhas não coincidem!");
		return;
	}

	const response = await fetch("http://localhost:5000/usuarios", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ nome, email, senha, salario })
	});

	const data = await response.json();
	if (response.ok) {
		alert("Usuário cadastrado com sucesso! Faça login para continuar.");
		window.location.href = "loginpage.html";
	} else {
		alert(data.error || "Erro ao cadastrar usuário!");
	}
}

document.querySelector('.sign-in-container form').addEventListener('submit', loginUsuario);

async function loginUsuario(event) {
	event.preventDefault();
	const email = document.getElementById('logEmail').value;
	const senha = document.getElementById('logSenha').value;
	const response = await fetch("http://localhost:5000/login", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ email, senha })
	});
	const data = await response.json();
	if (response.ok) {
		localStorage.setItem("usuarioEmail", email);
		window.location.href = "../principal/index.html";
	}
	else {
		alert(data.error || "Erro ao fazer login!");
	}
}