// se importan estas tres librerias que hacen que todo funcione, o sea mas facil
// (En Javascript no necesitamos importar pygame, sys, asyncio o random)

// configuacion 
const canvas = document.getElementById('gameCanvas');
const window_ctx = canvas.getContext('2d');
const anchura = 600;
const altura = 800;
// watch = pg.time.Clock() -> en JS usamos requestAnimationFrame

// pajaro
let pajaro_rect = { 
    x: 0, y: 0, width: 30, height: 30, 
    centerx: anchura / 2, centery: altura / 2, 
    top: 0, bottom: 0 
};
pajaro_rect.x = pajaro_rect.centerx - 15;
pajaro_rect.y = pajaro_rect.centery - 15;
const gravedad = 0.25;
let movimiento_y = 0; 

// suelo
let suelo_rect = { x: 0, y: 750, width: anchura, height: 50 };

// estado del juego
let juego_activo = false; 
let puntuacion = 0;
let max_puntuacion = 0;

// font y colores 
let fuente = "50px Arial";
let fuente_sombra = "35px Arial";
const blanco = "rgb(255, 255, 255)";
const negro = "rgb(0, 0, 0)";

// hace un sombeado en las letras para mejor contraste 
function dibujar_texto_sombreado(texto, font, color, x, y, ventana) {
    ventana.font = font;
    ventana.textAlign = "center";
    ventana.textBaseline = "middle";
    
    // Sombra
    ventana.fillStyle = negro;
    ventana.fillText(texto, x + 2, y + 2);
    
    // Texto
    ventana.fillStyle = color;
    ventana.fillText(texto, x, y);
}

// el sistema como que busca imagenes guardadas para remplazarlas, si no se queda como esta
function cargar_imagen(nombre_archivo, ancho_tamano, alto_tamano, color_reserva) {
    let img = new Image();
    img.src = nombre_archivo;
    // Guardamos el color de reserva por si la imagen falla en cargar
    img.color_reserva = color_reserva;
    return img;
}

// Cargar imágenes segun las variables de arriba
let imagen_fondo = cargar_imagen('fondo.png', anchura, altura, 'rgb(135, 206, 235)');
let imagen_pajaro = cargar_imagen('pajaro.png', 30, 30, 'rgb(255, 255, 0)');
let imagen_suelo = cargar_imagen('suelo.png', anchura, 50, 'rgb(0, 0, 0)');
let imagen_tubo = cargar_imagen('tubo.png', 75, 800, 'rgb(0, 200, 0)');
// imagen_tubo_invertido se dibuja invirtiendo el contexto en JS

// tubitos
let tubos = [];
// CREARTUBO = pg.USEREVENT -> En JS lo hacemos con un temporizador en el bucle principal

// como se crea cada tubo y que tamano y forma tiene
function crear_tubo() {
    let pos_y_aleatoria = Math.floor(Math.random() * (600 - 250 + 1)) + 250; 
    let entre_tubos = 180;  

    let tubo_inferior = { x: 600, y: pos_y_aleatoria, width: 75, height: 800, top: pos_y_aleatoria, right: 675 };
    let tubo_superior = { x: 600, y: pos_y_aleatoria - entre_tubos - 800, width: 75, height: 800, top: pos_y_aleatoria - entre_tubos - 800, right: 675 };
    
    return [tubo_superior, tubo_inferior];
}

// Funcion extra en JS para colisiones igual que colliderect de Pygame
function colliderect(rect1, rect2) {
    return (
        rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y
    );
}

// bucle , permite que el juego este abierto o se puede cerrar 
function main() {
    
    let timer_tubos = 0; // Usado para el CREARTUBO

    // Equivalente al while True de Python
    function game_loop() {
        
        // Simular eventos pygame
        // (Los eventos KEYDOWN están conectados fuera del bucle con addEventListener)
        
        if (juego_activo) {
            timer_tubos += 16.6; // ~1 frame a 60fps
            if (timer_tubos >= 2000) { // cada 2000 ms
                let nuevos = crear_tubo();
                tubos.push(nuevos[0], nuevos[1]);
                timer_tubos = 0;
            }
        }

        // le da color 
        // aca igual mira si puede en vez de poner un color solido, si puede cargar la imagen
        if (imagen_fondo.complete && imagen_fondo.naturalWidth !== 0) {
            window_ctx.drawImage(imagen_fondo, 0, 0, anchura, altura);
        } else {
            window_ctx.fillStyle = imagen_fondo.color_reserva;
            window_ctx.fillRect(0, 0, anchura, altura);
        }

        // fisicas del pajaro
        if (juego_activo) {
            movimiento_y += gravedad;
            pajaro_rect.centery += movimiento_y;
            pajaro_rect.y = pajaro_rect.centery - 15; // actualizar el origen Y del rect
            pajaro_rect.top = pajaro_rect.y;
            pajaro_rect.bottom = pajaro_rect.y + 30;

            // Dibujar y mover tubos
            for (let i = 0; i < tubos.length; i++) {
                let tubo = tubos[i];
                let ancho = 3;
                tubo.x -= ancho;
                tubo.right -= ancho;
                
                // Dibujar la imagen del tubo
                // Aca mira si el tubo de arriba tiene imagen, y el tubo de abajo lo copia, para no hacer dos procesos igual 
                if (imagen_tubo.complete && imagen_tubo.naturalWidth !== 0) {
                    if (tubo.top < 0) {
                        // JS invierte imagen asi:
                        window_ctx.save();
                        window_ctx.translate(tubo.x + tubo.width/2, tubo.y + tubo.height/2);
                        window_ctx.scale(1, -1);
                        window_ctx.drawImage(imagen_tubo, -tubo.width/2, -tubo.height/2, tubo.width, tubo.height);
                        window_ctx.restore();
                    } else {
                        window_ctx.drawImage(imagen_tubo, tubo.x, tubo.y, tubo.width, tubo.height);
                    }
                } else {
                    window_ctx.fillStyle = imagen_tubo.color_reserva;
                    window_ctx.fillRect(tubo.x, tubo.y, tubo.width, tubo.height);
                }
            }
            
            // Limpiar tubos que salen de pantalla
            tubos = tubos.filter(t => t.right > -50);

            // Colisiones, cada que toca el estado se pone false 
            if (colliderect(pajaro_rect, suelo_rect) || pajaro_rect.top <= 0 || pajaro_rect.bottom >= 750) {
                juego_activo = false;
            }
            for (let i = 0; i < tubos.length; i++) {
                if (colliderect(pajaro_rect, tubos[i])) {
                    juego_activo = false;
                }
            }
            
            // Puntuacion simple
            for (let i = 0; i < tubos.length; i++) {
                let tubo = tubos[i];
                let pajaro_centerx = pajaro_rect.x + pajaro_rect.width/2;
                let tubo_centerx = tubo.x + tubo.width/2;
                // se suma 0.5 porque hay un tubo arriba y otro abajo, total 1 
                if (tubo_centerx >= pajaro_centerx - 1 && tubo_centerx <= pajaro_centerx + 1) {
                    puntuacion += 0.5;
                    if (puntuacion > max_puntuacion) {
                        max_puntuacion = puntuacion;
                    }
                }
            }

        } else {
            // muestra los dos textos de iniciar o reiniciar
            if (tubos.length === 0 && puntuacion === 0) {
                dibujar_texto_sombreado("SPACE para INICIAR", fuente, blanco, anchura / 2, altura / 2 - 50, window_ctx);
            } else {
                dibujar_texto_sombreado("SPACE para REINICIAR", fuente, blanco, anchura / 2, altura / 2 - 50, window_ctx);
            }
        }

        // color de las cosas (ahora se dibujan las imágenes)
        if (imagen_pajaro.complete && imagen_pajaro.naturalWidth !== 0) {
            window_ctx.drawImage(imagen_pajaro, pajaro_rect.x, pajaro_rect.y, pajaro_rect.width, pajaro_rect.height);
        } else {
            window_ctx.fillStyle = imagen_pajaro.color_reserva;
            window_ctx.fillRect(pajaro_rect.x, pajaro_rect.y, pajaro_rect.width, pajaro_rect.height);
        }

        if (imagen_suelo.complete && imagen_suelo.naturalWidth !== 0) {
            window_ctx.drawImage(imagen_suelo, suelo_rect.x, suelo_rect.y, suelo_rect.width, suelo_rect.height);
        } else {
            window_ctx.fillStyle = imagen_suelo.color_reserva;
            window_ctx.fillRect(suelo_rect.x, suelo_rect.y, suelo_rect.width, suelo_rect.height);
        }

        // muestra el texto de la puntuacion 
        // Se convierte la puntuacion (que puede ser 0.5, 1.0) a entero, y luego a texto "str"
        dibujar_texto_sombreado(Math.floor(puntuacion).toString(), fuente, blanco, anchura / 2, 40, window_ctx);
        dibujar_texto_sombreado(`Max: ${Math.floor(max_puntuacion)}`, fuente_sombra, blanco, anchura / 2, 80, window_ctx);
        
        // pg.display.update() / watch.tick(60)
        requestAnimationFrame(game_loop);
    }
    
    // Captura de eventos - Equivalente a for evento in pg.event.get()
    function saltar() {
        if (juego_activo === false) {
            // Reiniciar juego
            juego_activo = true;
            tubos = [];
            pajaro_rect.centerx = 100;
            pajaro_rect.centery = 400;
            pajaro_rect.x = pajaro_rect.centerx - 15; // actualizar esquina
            pajaro_rect.y = pajaro_rect.centery - 15;
            movimiento_y = 0;
            puntuacion = 0;
            timer_tubos = 0;
        }
        movimiento_y = -6;
    }

    // Tecla ESPACIO (PC)
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            saltar();
            e.preventDefault();
        }
    });

    // Tocar Pantalla / Hacer Clic (Móviles / PC)
    window.addEventListener('touchstart', (e) => {
        saltar();
        e.preventDefault();
    }, {passive: false});

    window.addEventListener('mousedown', (e) => {
        saltar();
    });

    // Iniciar el bucle infinito
    requestAnimationFrame(game_loop);
}

// if __name__ == "__main__":
main();
