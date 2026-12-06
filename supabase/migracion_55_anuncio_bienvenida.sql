-- Migración 55: un anuncio también puede usar una foto guardada en la propia web (img/anuncios/),
-- y se publica el anuncio de bienvenida.

alter table public.anuncios drop constraint if exists anuncios_foto_check;
alter table public.anuncios add constraint anuncios_foto_check check (foto is null
  or foto ~ '^https://qshmdysaoulypgbeckcz\.supabase\.co/storage/v1/object/public/anuncios/[A-Za-z0-9_./-]{1,200}$'
  or foto ~ '^https://24scope\.github\.io/21st/img/anuncios/[a-z0-9_-]{1,60}\.(webp|jpg|png)$');

insert into public.anuncios (titulo, etiqueta, bajada, fondo, foto, autor_miembro, cuerpo) values (
'¡Bienvenidos al Panel de control 21st!',
'BIENVENIDA',
'Todo lo de la legión, en un solo lugar.',
'carmesi',
'https://24scope.github.io/21st/img/anuncios/bienvenida.webp',
null,
$html$<p style="font-size: 16px">¡Bienvenidos, soldados de la <strong>Legión 21st</strong>! Este es el <strong>Panel de control 21st</strong>, la web de la legión.</p>
<blockquote><strong>¿Para qué está?</strong> Para <strong>administrar y mejorar las tareas administrativas</strong> de la legión y <strong>ahorrarnos tiempo a todos</strong>. Lo que antes se hacía a mano, entre planillas y mensajes sueltos, ahora se hace en un par de clics y queda todo en el mismo lugar.</blockquote>
<h2>¿Qué podés hacer?</h2>
<p>Todas estas secciones están en el menú de la izquierda, en <strong>Principal</strong>, y las puede usar cualquier miembro:</p>
<ul>
<li><strong style="color: #ff6b81">Inicio</strong>: los anuncios de Comandancia, las próximas actividades y lo último que se registró en la legión.</li>
<li><strong style="color: #ff6b81">Mi perfil</strong>: tu ficha, con tu rango, el resumen del mes y las actividades que registraste.</li>
<li><strong style="color: #ff6b81">Escalafón</strong>: los rangos de la legión, con sus modelos y la información de cada uno.</li>
<li><strong style="color: #ff6b81">Calendario</strong>: las actividades programadas, para que no te pierdas ninguna.</li>
<li><strong style="color: #ff6b81">Reglamento</strong>: las normas de la legión, siempre a mano.</li>
<li><strong style="color: #ff6b81">Herramienta de Debrief</strong>: arma el informe de debrief por vos. Cargás responsables, felicitaciones, observaciones y participantes, lo ordena por rango y lo copia listo para pegar en Discord.</li>
<li><strong style="color: #ff6b81">Registrar actividad</strong>: cargás tus entrenamientos, capacitaciones, roles y trys. Se suman solos a las planillas y te arma el informe para el canal que corresponde.</li>
<li><strong style="color: #ff6b81">Informar inactividad</strong>: avisás si vas a estar ausente, sin tener que andar buscando a quién decirle.</li>
<li><strong style="color: #ff6b81">Reporte de bugs</strong>: si algo de la web no funciona o se puede mejorar, reportalo acá y el Administrador Web te responde.</li>
</ul>
<hr>
<p style="text-align: center"><em>Cuanto más la usemos, menos tiempo perdemos en papeleo y más tiempo nos queda para rolear.</em><br><strong>¡Nos vemos en el campo de batalla!</strong></p>$html$
);
