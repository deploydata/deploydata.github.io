// Lo que falta definir del negocio. Con null, el elemento no se muestra.
export default {
  claveCorreo: 'ffb88f40-7934-4fbc-87fe-d5cf719ae651',       // clave pública de web3forms.com: los pedidos llegan al correo con el que se generó. Solo se usa cuando no hay servidor
  planilla: null,          // dirección /exec de planilla/Codigo.gs: además del correo, cada pedido queda en una planilla de Google
  responsable: 'Damian Alejandro Gomez, a cargo de Deploy Data. Calle 525, Tolosa, La Plata (CP 1906), Buenos Aires. Para consultas sobre tus datos: damian@genesisdata.com.ar.',       // para la página de privacidad: quién responde por los datos y a qué email escribirle
  whatsapp: null,          // ej.: '5491112345678' → aparece «Escribir por WhatsApp» después de enviar
  plazoRespuesta: null,    // ej.: 'hoy mismo si es horario laboral'. Prometé solo lo que puedan cumplir.
};
