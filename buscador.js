// Buscador de funciones que entiende cómo habla el cliente.
// Cada función del ERP tiene al lado las palabras con que la gente la pide. Para enseñarle una nueva, sumala acá.
// En el panel aparece lo que buscaron sin encontrar: es la mejor lista para seguir completando.
const PALABRAS = {
  'Facturación': 'factura facturar facturador boleta ticket comprobante venta vender mostrador arca afip cae electronica fiscal cobrar caja rapida pos punto de venta',
  'Cotizaciones': 'presupuesto presupuestar cotizar proforma precio para obra oferta',
  'Pedidos': 'pedido encargo orden nota de pedido whatsapp telefono preventa preventista reserva reservar encargar comprar cliente pide mensaje chat',
  'Entregas pendientes': 'acopio acopiar retiro retirar parcial saldo pendiente falta entregar remito despacho entregado a medias deuda de mercaderia parte viene a buscar obra entrega',
  'Borradores de ventas': 'borrador guardar para despues venta sin terminar pausar',
  'Clientes': 'cliente ficha agenda contactos cartera cuit comprador',
  'Vendedores': 'vendedor comercial corredor viajante preventista empleado equipo de ventas',
  'Lista de precios': 'precio tarifa mayorista minorista distribuidor revendedor descuento por cliente gremio lista costo de venta',
  'Actualización masiva de precios': 'aumento aumentar subir precios actualizar inflacion proveedor remarcar ajuste porcentaje lista nueva cambio de precio excel',
  'Etiquetas de góndola y carteles': 'etiqueta cartel gondola imprimir precio codigo de barras rotulo estante lector escaner',
  'Promociones': 'promo oferta descuento rebaja combo bonificacion 2x1',
  'Cobranzas': 'cobrar cobro pago plata deudores cobrador morosos',
  'Recibos': 'recibo comprobante de pago constancia',
  'Solicitudes de compra': 'pedir mercaderia necesidad de compra requerimiento',
  'Órdenes de compra': 'comprar compra pedido a proveedor orden',
  'Recepción de mercadería': 'recibir mercaderia ingreso llega camion descarga entrada de stock',
  'Control de calidad': 'calidad fallado roto rechazo revision mercaderia mala',
  'Proveedores': 'proveedor fabrica fabricante distribuidor a quien le compro',
  'Cuentas de proveedores': 'cuanto debo deuda con proveedores cuenta corriente',
  'Órdenes de pago': 'pagar pago a proveedores',
  'Evaluación de proveedores': 'comparar proveedores mejor proveedor conviene',
  'Facturas de compra': 'factura de proveedor cargar compra gasto',
  'Devoluciones': 'devolver devolucion cambio reclamo nota de credito garantia',
  'Gastos': 'gasto egreso alquiler luz servicios salida de plata',
  'Recetas de elaboración': 'receta formula fabricar elaborar mezcla composicion armado kit hormigon',
  'Órdenes de producción': 'produccion producir fabricar fabrica elaborar armar taller corte',
  'Insumos': 'insumo materia prima material',
  'Productos': 'producto articulo catalogo codigo item mercaderia codigo de barras foto',
  'Unidades de medida': 'metro kilo litro unidad caja bolsa suelto fraccionar por metro cuadrado cubico bulto pack',
  'Gestión de costos': 'costo margen ganancia rentabilidad cuanto gano utilidad',
  'Consulta de stock': 'stock inventario existencia cuanto hay cantidad disponible mercaderia deposito quedan',
  'Stock mínimo y reposición': 'reponer reposicion minimo faltante quiebre falta alerta que comprar sin stock agotado',
  'Recuentos de inventario': 'contar conteo inventario recuento control toma fisica diferencia',
  'Lotes y vencimientos': 'lote vencimiento vence vencido partida trazabilidad fecha',
  'Transferencias entre depósitos': 'mover pasar sucursal deposito traslado local envio interno',
  'Ajustes de stock': 'ajuste corregir rotura perdida robo faltante merma diferencia',
  'Depósitos': 'deposito sucursal local galpon almacen varios locales patio',
  'Viajes': 'viaje hoja de ruta traslado recorrido camion',
  'Mis viajes': 'chofer celular app viaje',
  'Servicios de flete': 'flete fletero envio tercerizado transporte costo de envio',
  'Balanzas': 'balanza peso pesar pesada bascula tara arena piedra granel kilo tonelada arido',
  'Logística y reparto': 'reparto repartir entrega envio domicilio zona ruta camion logistica distribucion mandar',
  'Mis repartos': 'chofer repartidor celular app entregar',
  'Cobranzas en ruta': 'cobrar en la calle chofer cobra reparto contra entrega',
  'Transportistas': 'expreso transporte tercero transportista correo',
  'Vehículos': 'auto camion camioneta flota patente utilitario autoelevador clark',
  'Choferes y repartidores': 'chofer conductor repartidor personal licencia registro',
  'Documentación y vencimientos': 'vtv seguro cedula licencia registro vence papeles documentacion vencimiento',
  'Cargas de combustible': 'nafta gasoil combustible tanque estacion carga surtidor',
  'Rendimiento y comparativos': 'consumo kilometros litros rinde gasta comparar',
  'Alertas de combustible': 'robo de combustible alerta consumo raro desvio',
  'Planes de mantenimiento': 'service mantenimiento aceite preventivo mecanico taller',
  'Historial de mantenimiento': 'reparacion arreglo mecanico historial taller',
  'Neumáticos': 'goma cubierta rueda neumatico',
  'Costos y rentabilidad': 'costo por kilometro ganancia vehiculo conviene rentabilidad',
  'Panel financiero': 'finanzas flujo de caja plata resumen cash flow tesoreria',
  'Caja': 'caja efectivo arqueo cierre apertura cajero caja chica',
  'Bancos': 'banco cuenta bancaria transferencia extracto',
  'Billeteras': 'mercado pago mercadopago billetera virtual qr uala modo',
  'Tarjetas': 'tarjeta debito credito cuotas posnet cupon lapos payway',
  'Cheques': 'cheque echeq e-cheq diferido rechazado tercero endosar',
  'Transferencias propias': 'pasar plata entre cuentas transferencia',
  'Conciliación': 'conciliar banco extracto coincide control',
  'Cuenta corriente de clientes': 'fiado fiar cuaderno anotar deuda debe me deben saldo credito libreta cuenta corriente moroso',
  'Límite de crédito': 'fiado tope cuanto puede deber limite credito maximo bloquear',
  'Vencimientos': 'vence vencido plazo 30 dias fecha de pago atrasado mora',
  'Saldos de proveedores': 'cuanto debo deuda proveedor pagar',
  'Impuestos y alícuotas': 'iva impuesto alicuota tasa',
  'Percepciones y retenciones': 'percepcion retencion ingresos brutos iibb arba agip',
  'Libro de IVA ventas': 'iva libro contador ventas debito fiscal',
  'Libro de IVA compras': 'iva libro contador compras credito fiscal',
  'Comprobantes fiscales': 'factura a b c nota de credito debito arca afip cae',
  'Exportar información fiscal': 'contador exportar txt excel estudio contable arca afip',
  'Inteligencia empresarial': 'tablero dashboard grafico indicador analisis decision numeros estadistica bi',
  'Ventas por período': 'cuanto vendi vendimos mes dia semana reporte facturacion informe',
  'Inventarios': 'valor del stock informe inventario',
  'Actividad de caja': 'movimientos de caja informe diario',
  'Cuentas por cobrar': 'me deben deudores cobrar pendiente fiado',
  'Cuentas por pagar': 'debo pagar deuda pendiente',
  'Mis tareas': 'tarea pendiente organizar to do',
  'Calendario': 'agenda turno fecha calendario',
  'Tareas por responsable': 'empleado asignar quien hace equipo personal',
  'Reglas de tareas': 'automatizar automatico regla',
  'Recordatorios': 'recordar aviso alerta notificacion avisar',
  'Plantillas': 'plantilla modelo repetir',
};
const VACIAS = new Set('a al algo ante con como cual cuando de del desde el ella en entre es esa ese eso esta este esto hacer hago hay la las le les lo los me mi mis muy no nos o para pero por puedo poder que quien quiero necesito se si sin sobre son su sus tengo tener tiene tienen te un una uno unos usar ver y ya sistema programa software gestion control controlar manejar manejo llevar funcion modulo'.split(' '));
export const plano = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const trozos = s => plano(s).split(/[^a-z0-9]+/).filter(Boolean);
// «facturando», «facturas» y «facturación» comparten raíz
const raiz = w => { let x = w; if (x.length > 4) x = x.replace(/(es|s)$/, ''); if (x.length > 6) x = x.replace(/(aciones|acion|ciones|cion|adores|ador|adora|iendo|ando|idos|ido|ados|ado|adas|ada|ar|er|ir)$/, ''); return x.length > 4 ? x.replace(/[aeio]$/, '') : x; };
// Distancia de tipeo: cuenta también dos letras cambiadas de lugar
function distancia(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9; let p2, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const f = [i]; for (let j = 1; j <= b.length; j++) { f[j] = Math.min(p[j] + 1, f[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) f[j] = Math.min(f[j], p2[j - 2] + 1); } p2 = p; p = f; } return p[b.length];
}
const suena = w => w.replace(/qu/g, 'k').replace(/c(?=[ei])/g, 's').replace(/c(?!h)/g, 'k').replace(/z/g, 's').replace(/v/g, 'b').replace(/ll/g, 'y').replace(/(?<!c)h/g, '');
function parecido(q, w, ultima) {
  if (q === w) return 5; const a = raiz(q), b = raiz(w); if (a === b && a.length > 2) return 4; if (a.length > 3 && suena(a) === suena(b)) return 3.5;
  if (ultima && q.length > 2 && w.startsWith(q)) return 3; // todavía está escribiendo
  if (a.length > 4 && b.length > 4 && (a.startsWith(b) || b.startsWith(a))) return 2.5;
  const max = q.length > 7 ? 2 : q.length > 4 ? 1 : 0; return max && w.length > 4 && distancia(q, w, max) <= max ? 2 : 0;
}
export function indexar(funciones) { // [{ nombre, area }]
  return funciones.map(f => ({ ...f, propias: trozos(f.nombre).filter(w => !VACIAS.has(w)), otras: [...new Set(trozos(PALABRAS[f.nombre] || ''))].filter(w => !VACIAS.has(w)), deArea: trozos(f.area).filter(w => !VACIAS.has(w)) }));
}
export function buscar(indice, texto) {
  const todas = trozos(texto), q = todas.filter(w => !VACIAS.has(w) && (w.length > 1)); if (!q.length) return { vacia: true, lista: [] };
  const lista = indice.map(f => {
    const texto = ' ' + plano(PALABRAS[f.nombre] || '') + ' ';
    let suma = 0, aciertos = 0, nombre = false;
    q.forEach((w, i) => { const ult = i === q.length - 1, m = l => l.reduce((x, y) => Math.max(x, parecido(w, y, ult)), 0), a = m(f.propias), b = m(f.otras), c = m(f.deArea) * .4, p = Math.max(a * 1.35, b, c); if (p >= 1) { aciertos++; suma += p; } if (a > 0 && a * 1.35 >= b) nombre = true; });
    for (let i = 1; i < todas.length; i++) if (texto.includes(` ${todas[i - 1]} ${raiz(todas[i])}`)) suma += 3; // «me deben», «por metro»
    return { f, puntos: suma, parte: aciertos / q.length, nombre };
  }).filter(r => r.puntos > 0);
  const mejor = Math.max(0, ...lista.map(r => r.parte)), tope = Math.max(0, ...lista.filter(r => r.parte === mejor).map(r => r.puntos));
  // Se queda con lo que responde a más palabras de la frase. Media frase alcanza; menos es adivinar.
  return { vacia: false, lista: mejor < .5 && q.length > 1 && mejor < .34 ? [] : lista.filter(r => r.parte === mejor && r.puntos >= tope * .5).sort((a, b) => b.puntos - a.puntos) };
}
