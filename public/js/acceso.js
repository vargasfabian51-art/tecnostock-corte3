let registro = false;
const formulario = document.getElementById('formAcceso');
const aviso = document.getElementById('avisoAcceso');

function mostrarAviso(texto, correcto) {
  aviso.className = 'alert ' + (correcto ? 'alert-success' : 'alert-danger');
  aviso.textContent = texto;
}

const despedida = sessionStorage.getItem('despedida');
if (despedida) {
  mostrarAviso(despedida, true);
  sessionStorage.removeItem('despedida');
}

document.getElementById('cambiarModo').addEventListener('click', function() {
  registro = !registro;
  formulario.reset();
  aviso.className = 'alert d-none';
  document.getElementById('campoNombre').classList.toggle('d-none', !registro);
  document.getElementById('campoConfirmar').classList.toggle('d-none', !registro);
  document.getElementById('tituloAcceso').textContent = registro ? 'Crea tu cuenta' : 'Inicia sesión';
  document.getElementById('subtituloAcceso').textContent = registro ? 'Completa tus datos para acceder al inventario.' : 'Ingresa tus datos para continuar.';
  document.getElementById('botonAcceso').textContent = registro ? 'Registrarme' : 'Ingresar';
  document.getElementById('clave').autocomplete = registro ? 'new-password' : 'current-password';
  this.textContent = registro ? 'Ya tengo cuenta. Iniciar sesión' : '¿No tienes cuenta? Regístrate';
});

formulario.addEventListener('submit', async function(evento) {
  evento.preventDefault();
  const correo = document.getElementById('correo').value.trim();
  const clave = document.getElementById('clave').value;
  const nombre = document.getElementById('nombre').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || clave.length < 6 || clave.length > 100) return mostrarAviso('Escribe un correo válido y una contraseña de 6 a 100 caracteres.');
  if (registro && nombre.length < 3) return mostrarAviso('Escribe tu nombre completo, con al menos 3 caracteres.');
  if (registro && clave !== document.getElementById('confirmar').value) return mostrarAviso('Las contraseñas no coinciden.');
  const boton = document.getElementById('botonAcceso');
  boton.disabled = true;
  try {
    const respuesta = await fetch(registro ? '/api/registro' : '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre, correo, clave }) });
    const datos = await respuesta.json();
    if (!respuesta.ok) throw new Error(datos.error);
    if (registro) {
      document.getElementById('cambiarModo').click();
      document.getElementById('correo').value = correo;
      mostrarAviso(datos.mensaje, true);
    } else {
      localStorage.setItem('tecnostockToken', datos.token);
      location.href = 'panel.html';
    }
  } catch (error) {
    mostrarAviso(error.message === 'Failed to fetch' ? 'No se pudo conectar. Comprueba que npm start siga ejecutándose.' : error.message);
  } finally {
    boton.disabled = false;
  }
});
