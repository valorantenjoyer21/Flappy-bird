import pygame as pg
import sys 
import asyncio 
import random 

# se importan estas tres librerias que hacen que todo funcione, o sea mas facil

# configuacion 
pg.init()
anchura, altura = 600, 800
window = pg.display.set_mode((anchura, altura))
watch = pg.time.Clock()

#pajaro
pajaro_rect = pg.Rect(0, 0, 30, 30)
pajaro_rect.center = (anchura // 2, altura // 2)  # para ue el pajaro inicie en la mitad al iniciar
gravedad = 0.25
movimiento_y = 0 

# suelo
suelo_rect = pg.Rect(0, 750, anchura, 50)

# estado del juego
juego_activo = False 
puntuacion = 0
max_puntuacion = 0

# font y colores 
fuente = pg.font.Font(None, 50)
fuente_sombra = pg.font.Font(None, 35)
blanco = (255, 255, 255)
negro = (0, 0, 0)

#hace un sombeado en las letras para mejor contraste 
def dibujar_texto_sombreado(texto, font, color, x, y, ventana):
    sombra = font.render(texto, True, negro)
    rect_sombra = sombra.get_rect(center=(x+2, y+2))
    ventana.blit(sombra, rect_sombra)
    img = font.render(texto, True, color)
    rect_img = img.get_rect(center=(x, y))
    ventana.blit(img, rect_img)

# el sistema como que busca imagenes guardadas para remplazarlas, si no se queda como esta
def cargar_imagen(nombre_archivo, tamano, color_reserva):
    try:
        # Intenta cargar la imagen si existe
        img = pg.image.load(nombre_archivo).convert_alpha()
        img = pg.transform.scale(img, tamano)
        return img
    except Exception:
        # Si no existe, crea un rectángulo sólido de color para no dar error
        superficie = pg.Surface(tamano)
        superficie.fill(color_reserva)
        return superficie

# Cargar imágenes segun las variables de arriba
imagen_fondo = cargar_imagen('fondo.png', (anchura, altura), (135, 206, 235))
imagen_pajaro = cargar_imagen('pajaro.png', (30, 30), (255, 255, 0))
imagen_suelo = cargar_imagen('suelo.png', (anchura, 50), (0, 0, 0))
imagen_tubo = cargar_imagen('tubo.png', (75, 800), (0, 200, 0))
imagen_tubo_invertido = pg.transform.flip(imagen_tubo, False, True)

# tubitos
tubos = []
CREARTUBO = pg.USEREVENT
pg.time.set_timer(CREARTUBO, 2000) # cada cuanto se genera un tubo 

# como se crea cada tubo y que tamano y forma tiene
def crear_tubo():
    pos_y_aleatoria = random.randint(250, 600) # da un numero x para que el hueco siempre sea diferente
    entre_tubos = 180  # se cambia para cambiar la distancia entre t

    tubo_inferior = pg.Rect(600, pos_y_aleatoria, 75, 800)
    tubo_superior = pg.Rect(600, pos_y_aleatoria - entre_tubos - 800, 75, 800)
    
    return tubo_superior, tubo_inferior


async def main():
    global juego_activo, puntuacion, max_puntuacion, movimiento_y, tubos

    # bucle , permite que el juego este abierto o se puede cerrar 
    while True:
        for evento in pg.event.get():
            if evento.type == pg.QUIT:
                pg.quit()
                sys.exit()

            #si el juego no toca space el juego va a estar false, si no ps se incia
            if evento.type == pg.KEYDOWN:
                if evento.key == pg.K_SPACE:
                    if juego_activo == False:
                        # Reiniciar juego
                        juego_activo = True
                        tubos.clear()
                        pajaro_rect.center = (100, 400)
                        movimiento_y = 0
                        puntuacion = 0
                    
                    movimiento_y = -6

            if evento.type == CREARTUBO and juego_activo:
                tubos.extend(crear_tubo())
                
        # le da color 
        #aca igual mira si puede en vez de poner un color solido, si puede cargar la imagen
        window.blit(imagen_fondo, (0, 0))

        # fisicas del pajaro
        if juego_activo:
            movimiento_y += gravedad
            pajaro_rect.centery += movimiento_y

            # Dibujar y mover tubos
            for tubo in tubos:
                ancho = 3
                tubo.centerx -= (ancho)
                
                # Dibujar la imagen del tubo
                # Aca mira si el tubo de arriba tiene imagen, y el tubo de abajo lo copia, para no hacer dos procesos igual 
                if tubo.top < 0:
                    window.blit(imagen_tubo_invertido, tubo)
                else:
                    window.blit(imagen_tubo, tubo)
            
            # Limpiar tubos que salen de pantalla
            tubos = [t for t in tubos if t.right > -50]

            # Colisiones, cada que toca el estado se pone false 
            if pajaro_rect.colliderect(suelo_rect) or pajaro_rect.top <= 0 or pajaro_rect.bottom >= 750:
                juego_activo = False
            for tubo in tubos:
                if pajaro_rect.colliderect(tubo):
                    juego_activo = False
            
            # Puntuacion simple
            for tubo in tubos:
                # se suma 0.5 porque hay un tubo arriba y otro abajo, total 1 
                if tubo.centerx >= pajaro_rect.centerx - 1 and tubo.centerx <= pajaro_rect.centerx + 1:
                    puntuacion += 0.5
                    if puntuacion > max_puntuacion:
                        max_puntuacion = puntuacion

        else:
            # muestra los dos textos de iniciar o reiniciar
            if len(tubos) == 0 and puntuacion == 0:
                dibujar_texto_sombreado("SPACE para INICIAR", fuente, blanco, anchura // 2, altura // 2 - 50, window)
            else:
                dibujar_texto_sombreado("SPACE para REINICIAR", fuente, blanco, anchura // 2, altura // 2 - 50, window)

        # color de las cosas (ahora se dibujan las imágenes)
        window.blit(imagen_pajaro, pajaro_rect)
        window.blit(imagen_suelo, suelo_rect)

        # muestra el texto de la puntuacion 
        # Se convierte la puntuacion (que puede ser 0.5, 1.0) a entero, y luego a texto "str"
        dibujar_texto_sombreado(str(int(puntuacion)), fuente, blanco, anchura // 2, 40, window)
        dibujar_texto_sombreado(f"Max: {int(max_puntuacion)}", fuente_sombra, blanco, anchura // 2, 80, window)
        
        pg.display.flip()
        watch.tick(60)
        
        # IMPORTANTE PARA PYGBAG / NAVEGADOR
        await asyncio.sleep(0)

if __name__ == "__main__":
    asyncio.run(main())