-- ============================================================================
-- Autorización SEMARNAT cargada desde Rodal · Marqueo forestal
-- Predio: EJIDO QUEBRADA DE CEBOLLAS
-- Resolutivo: Resolutivo20261210104343608MAVISEG0124
-- Ejecutar completo en: Supabase → SQL Editor → New query → Run
-- Requiere el esquema con tablas rodal_autorizaciones* (supabase/schema.sql).
-- ============================================================================

do $$
declare
  v_user   uuid := (select id from auth.users order by created_at limit 1);
  v_predio text := 'predio-quebrada-cebollas';
  v_auth   text := 'auth-resolutivo20261210104343608maviseg0124';
begin
  if v_user is null then
    raise exception 'Crea un usuario en Authentication → Users antes de cargar la autorización';
  end if;

  insert into public.rodal_predios
    (user_id, workspace, id, nombre, municipio, estado, anualidad, superficie_ha, autorizacion_id, updated_at)
  values (v_user, 'principal', v_predio, 'EJIDO QUEBRADA DE CEBOLLAS', 'Santiago Papasquiaro', 'Durango', 2026, 3928.64, v_auth, now())
  on conflict (user_id, workspace, id) do update set
    nombre = excluded.nombre, municipio = excluded.municipio, estado = excluded.estado,
    anualidad = excluded.anualidad, superficie_ha = excluded.superficie_ha,
    autorizacion_id = excluded.autorizacion_id, updated_at = now();

  insert into public.rodal_autorizaciones
    (user_id, workspace, id, predio_id, resolutivo_id, url, folio, oficio, bitacora, fecha, fecha_carga,
     predio, municipio, estado, titular, datum, turno, ciclo_corta, sistema_silvicola, metodo, vigencia,
     superficie_total_ha, superficie_forestal_ha, superficie_aprovechar_ha, superficie_intervenir_ha,
     volumen_total_m3, responsable, registro_forestal, martillo, monograma, codigo_identificacion,
     especies, normas, areas_proteccion, observaciones, origen, texto, creado, updated_at)
  values (v_user, 'principal', v_auth, v_predio, 'Resolutivo20261210104343608MAVISEG0124', 'http://sngf.semarnat.gob.mx:8080/MyPDFServer/pdf/Resolutivo20261210104343608MAVISEG0124.PDF', '', 'SG/130.2.2.2/002411/17', '10/C9-0197/09/17',
    '2017-10-02'::date, '2026-12-10'::date,
    'EJIDO QUEBRADA DE CEBOLLAS', 'Santiago Papasquiaro', 'Durango', 'POR CONDUCTO DEL COMISARIADO EJIDAL CON DOMICILIO PARA OIR Y RECIBIR NOTIFICACIONES EN CALLE MAR DE PLATA NO. 238 FRACCIONAMIENTO GUADALUPE', 'WGS84',
    100, 10, 'Combinado o mixto', 'Método Mexicano de Ordenación de Bosques Irregulares y Método de Desarrollo Silvícola',
    '2026-12-31'::date,
    14045.82, 13997.55, 3928.64, 3928.64,
    100039, 'UNIDAD DE ADMINISTRACION FORESTAL SANTIAGO PAPASQUIARO, S.C.', 'el Libro DGO, Tipo VI, Volumen 1, Número 7', 'MARTILLO',
    'FS-002', 'P-10-032-QUE-002/17', '["Pinus Arizonica","Pinus ayacahuite","Pinus durangensis","Pinus engelmannii","Pinus leiophylla","Pinus lumholtzi","Pinus teocote","Quercus sideroxylla"]'::jsonb, '["NOM-059-SEMARNAT-2010","NOM-060-SEMARNAT-1994","NOM-061-SEMARNAT-1994","NOM-015-SEMARNAT/SAGARPA-2007"]'::jsonb,
    '{"fauna":60.11,"riberena":651.76,"caminos":749.71,"conservacionSuelo":8479.02}'::jsonb, '', 'qr', 'DELEGACIÓN FEDERAL EN EL ESTADO DE DURANGO
OFICIO N° SG/130.2.2.2/002411/17
BITÁCORA: 10/C9-0197/09/17 
Durango, Durango, 02 de Octubre de 2017 
"2017, Año del Centenario de la Promulgación de la
Constitución Política de los Estados Unidos Mexicanos" EJIDO QUEBRADA DE CEBOLLAS 
Con   fundamento   en   lo   dispuesto   por   los   artículos   16,   18,   20,   26   y   32   Bis   fracciones   I,   III,   XXXIX   de   la   Ley   Orgánica   de   la
Administración Pública Federal; 1, 5, 11, 12 fracción XXXI, 16 fracción XXII, 58 fracción II, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70,
71, 72, 73, 74, 75, 77, 78, 79, 80, 81, 82, 83, 84, 97, 107, 108 y 115 de la Ley General de Desarrollo Forestal Sustentable; 37, 38 y 39
de su Reglamento; 40 fracción IX inciso d, del Reglamento Interior de la Secretaría de Medio Ambiente y Recursos Naturales, así como
a su solicitud de aprovechamiento forestal recibida en esta Secretaría de fecha 15 de Septiembre de 2017, al dictamen jurídico positiva
No. 784/17 de fecha 25 de Septiembre de 2017 emitido por la Unidad de Asuntos Jurídicos, al dictamen técnico positivo No. 180/17 de
fecha 02 de Octubre de 2017, y a la solicitud de opinión al Consejo Estatal Forestal de fecha 18 de Septiembre de 2017 de la cual han
transcurrido   los   diez   días   hábiles   para   emitirla   y   por   lo   tanto   conforme   al   artículo   75   de   la   Ley   General   de   Desarrollo   Forestal
Sustentable no existe objeción alguna, esta Delegación Federal autoriza el aprovechamiento de recursos forestales maderables y la
ejecución del Programa de Manejo Forestal, en los términos que a continuación se indican:
1.   DATOS DEL PREDIO O CONJUNTO DE PREDIOS: 
Nombre del predio   Municipio   Estado   Titular
EJIDO QUEBRADA DE CEBOLLAS   Santiago Papasquiaro   Durango   POR CONDUCTO DEL
COMISARIADO EJIDAL CON
DOMICILIO PARA OIR Y RECIBIR
NOTIFICACIONES EN CALLE MAR
DE PLATA NO. 238
FRACCIONAMIENTO GUADALUPE 
Ubicación geográfica 
Datum: WGS84
Nombre del predio: EJIDO QUEBRADA DE CEBOLLAS 
Vértice   Longitud Oeste / X (m)   Latitud Norte / Y (m) 
1   420506   2761940
2   420630   2761640
3   421527   2759430
4   426331   2746340
5   424646   2746960
6   424019   2747190
7   410445   2752200
8   408583   2756940
9   415294   2759760 Boulevard Durango 198, Colonia Jalisco, CP 34170, Durango, Dgo. www.semarnat.gob.mx
Tels: (618) 827 02 00; delegado@durango.semarnat.gob.mx   Página 
1 
DELEGACIÓN FEDERAL EN EL ESTADO DE DURANGO
OFICIO N° SG/130.2.2.2/002411/17
BITÁCORA: 10/C9-0197/09/17 
Durango, Durango, 02 de Octubre de 2017 
"2017, Año del Centenario de la Promulgación de la
Constitución Política de los Estados Unidos Mexicanos" 2.   TURNO, CICLO DE CORTA, SISTEMA SILVÍCOLA Y VIGENCIA: 
Nombre del predio   Turno
(años)
Ciclo de
corta
(años)
Sistema
silvícola
Método o sistema de manejo   Vigencia de la
presente
autorización al:
EJIDO QUEBRADA DE CEBOLLAS   100   10   Combinado o
mixto
Método Mexicano de Ordenación
de Bosques Irregulares y Método
de Desarrollo Silvícola
31/12/26
3.   SUPERFICIES, VOLÚMENES, ESPECIES Y ANUALIDADES: 
Nombre del predio   Superficie total (ha)   Superficie forestal (ha)   Superficie a aprovechar (ha)
EJIDO QUEBRADA DE CEBOLLAS   14045.82   13997.55   3928.64
Nombre del predio   Superficie a intervenir (hectáreas)   Volumen (metros cúbicos)
EJIDO QUEBRADA DE CEBOLLAS   3928.64 ( tres mil novecientos
veintiocho punto sesenta y cuatro )
100039 ( cien mil treinta y nueve )
Nombre del predio: EJIDO QUEBRADA DE CEBOLLAS
Anualidad   Día-Mes-Año   Especie   Superficie (ha)   Volumen (m³)   Unidad de medida
1   02/10/17 - 30/04/18   Pinus spp.   525.25   10323   Metros cúbicos v.t.a. 
1   02/10/17 - 30/04/18   Quercus spp.   525.25   691   Metros cúbicos v.t.a. 
2   01/05/18 - 31/12/18   Pinus spp.   227.51   8397   Metros cúbicos v.t.a. 
2   01/05/18 - 31/12/18   Quercus spp.   227.51   280   Metros cúbicos v.t.a. 
3   01/01/19 - 31/12/19   Pinus spp.   326.76   11388   Metros cúbicos v.t.a. 
3   01/01/19 - 31/12/19   Quercus spp.   326.76   720   Metros cúbicos v.t.a. 
4   01/01/20 - 31/12/20   Pinus spp.   350.21   10570   Metros cúbicos v.t.a. 
4   01/01/20 - 31/12/20   Quercus spp.   350.21   1316   Metros cúbicos v.t.a. 
5   01/01/21 - 31/12/21   Pinus spp.   454.05   9661   Metros cúbicos v.t.a. 
5   01/01/21 - 31/12/21   Quercus spp.   454.05   891   Metros cúbicos v.t.a. 
6   01/01/22 - 31/12/22   Pinus spp.   550.07   8791   Metros cúbicos v.t.a. 
6   01/01/22 - 31/12/22   Quercus spp.   550.07   389   Metros cúbicos v.t.a. 
7   01/01/23 - 31/12/23   Pinus spp.   343.89   8146   Metros cúbicos v.t.a. 
7   01/01/23 - 31/12/23   Quercus spp.   343.89   833   Metros cúbicos v.t.a. 
8   01/01/24 - 31/12/24   Pinus spp.   493.93   8472   Metros cúbicos v.t.a. 
8   01/01/24 - 31/12/24   Quercus spp.   493.93   399   Metros cúbicos v.t.a. 
9   01/01/25 - 31/12/25   Pinus spp.   282.07   7645   Metros cúbicos v.t.a. Boulevard Durango 198, Colonia Jalisco, CP 34170, Durango, Dgo. www.semarnat.gob.mx
Tels: (618) 827 02 00; delegado@durango.semarnat.gob.mx   Página 
2 
DELEGACIÓN FEDERAL EN EL ESTADO DE DURANGO
OFICIO N° SG/130.2.2.2/002411/17
BITÁCORA: 10/C9-0197/09/17 
Durango, Durango, 02 de Octubre de 2017 
"2017, Año del Centenario de la Promulgación de la
Constitución Política de los Estados Unidos Mexicanos" 9   01/01/25 - 31/12/25   Quercus spp.   282.07   737   Metros cúbicos v.t.a. 
10   01/01/26 - 31/12/26   Pinus spp.   374.9   9931   Metros cúbicos v.t.a. 
10   01/01/26 - 31/12/26   Quercus spp.   374.9   459   Metros cúbicos v.t.a. 
4.   El responsable de la ejecución técnica del programa de manejo forestal será: UNIDAD DE ADMINISTRACION FORESTAL SANTIAGO
PAPASQUIARO, S.C., inscrito en el Registro Forestal Nacional en el Libro DGO, Tipo VI, Volumen 1, Número 7, y será responsable
solidario con el titular del aprovechamiento, conforme a lo dispuesto por el artículo 108 fracción II de la Ley General de Desarrollo
Forestal Sustentable.
5.   La señalización de los árboles en pie a derribar deberá hacerse en la base del tocón conforme a continuación se indica:
Medio de marqueo/identificación   Monograma/color
MARTILLO   FS-002
6.   Se asigna(n) el o los siguientes códigos de identificación al predio, que deberá(n) indicarse en la documentación que utilice para
acreditar la legal procedencia de las materias primas forestales maderables que se obtengan del aprovechamiento:
Nombre del predio   Código de identificación
EJIDO QUEBRADA DE CEBOLLAS   P-10-032-QUE-002/17
7.   Además de las restricciones de protección ecológica previstas en el programa de manejo forestal, se deberán cumplir en lo conducente,
los   criterios   y   especificaciones   técnicas   establecidas   en   las   Normas   Oficiales   Mexicanas   NOM-059-SEMARNAT-2010;
NOM-060-SEMARNAT-1994; NOM-061-SEMARNAT-1994 y NOM-015-SEMARNAT/SAGARPA-2007.
8.   En caso de que exista cambio de responsable técnico, deberá avisar por escrito en un plazo no mayor de quince días hábiles después
de realizado el cambio. Dicho escrito deberá acompañarse de un informe sobre el estado que guarda la ejecución del programa de
manejo forestal a la fecha en que el sustituto recibe la responsabilidad, conforme a lo dispuesto por el artículo 83 del Reglamento de la
Ley General de Desarrollo Forestal Sustentable.
9.   La movilización de las materias primas resultantes del aprovechamiento deberá hacerla en apego a lo establecido en el artículo 115 de
la Ley General de Desarrollo Forestal Sustentable, así como 95 y 96 de su Reglamento.
10.   Los trámites de solicitud de remisiones forestales para el transporte de materias primas forestales que se obtengan del aprovechamiento
forestal autorizado, deberá realizarlos ante la Delegación Federal de esta Secretaría en el estado de Durango, órgano que cuenta con
las   atribuciones   establecidas   para   tal   efecto   en   el   artículo   40   fracción   XXXIII   del   Reglamento   Interior   de   la   Secretaría   de   Medio
Ambiente y Recursos Naturales, con sus reformas. Boulevard Durango 198, Colonia Jalisco, CP 34170, Durango, Dgo. www.semarnat.gob.mx
Tels: (618) 827 02 00; delegado@durango.semarnat.gob.mx   Página 
3 
DELEGACIÓN FEDERAL EN EL ESTADO DE DURANGO
OFICIO N° SG/130.2.2.2/002411/17
BITÁCORA: 10/C9-0197/09/17 
Durango, Durango, 02 de Octubre de 2017 
"2017, Año del Centenario de la Promulgación de la
Constitución Política de los Estados Unidos Mexicanos" 11.   De conformidad con los artículos 62 fracción IX de la Ley General de Desarrollo Forestal Sustentable y 27 de su Reglamento, deberá
presentar anualmente un informe que señale las distintas actividades en la ejecución, desarrollo y cumplimiento del Programa de
Manejo Forestal. El informe anual deberá contener la información de enero a diciembre y presentarse dentro del primer bimestre
siguiente del año que se informe.
12.   Durante el aprovechamiento forestal deberá de segregar las siguiente superficie: 60-11-00 Has. de áreas de protección a fauna,
651-76-00 has. de franjas protectoras de vegetación ribereña, 749-71-00 has de franjas protectoras de caminos y 8479-02-00 has de
áreas de conservación al suelo.
13.   De conformidad con el artículo 2 fracción III de la Ley General de Desarrollo Forestal Sustentable. Que refiere Desarrollar los bienes y
servicios ambientales y proteger, mantener y aumentar la biodiversidad que brindan los recursos forestales, Deberá respetar y cumplir
lo establecido en el programa de manejo forestal referente a las acciones de conservación de la biodiversidad realizando la ejecución
correspondiente de este punto hasta el término de la vigencia de la presente autorización.
14.   Las especies por aprovechar serán las siguientes: Pinus Arizonica, Pinus ayacahuite, Pinus durangensis, Pinus engelmannii, Pinus
leiophylla, Pinus lumholtzi, Pinus teocote y Quercus sideroxylla.
15.   Se recomienda que la aplicación del tratamiento de selección se haga en grupos con la finalidad de asegurar la regeneración, reducir
gastos así como dañar lo menos posible la vegetación y ahorrar tiempos de aprovechamiento.
16.   Dando seguimiento a lo que refiere el Artículo 84 de la LGDFS, esta Delegación realizara lo conducente para hacer cumplir el citado
artículo,   así   mismo   se   da   cumplimiento   a   lo   que   estipula   el   articulo   114   primer   párrafo   de   la   LGDFS   tomando   como   base   y
consideración el artículo 3 fracción XVIII como objetivo específico de la LGDFS.
17.   Deberá ejecutar lo establecido en el programa de manejo forestal, cumpliendo estrictamente con los métodos o el método de manejo
así como los tratamientos aplicar con la finalidad de realizar el buen manejo forestal del predio de manera que se cumpla el objetivo
de ordenación del bosque garantizando la producción y productividad en los diferentes ciclos de corta.
18.   La presente autorización podrá ser suspendida, extinguida, anulada o revocada por cualquiera de los supuestos contemplados en los
artículos 65, 66, 67 y 68 de la Ley General de Desarrollo Forestal Sustentable. Asimismo, podrá declararse su caducidad cuando no se
ejerza durante el término de su vigencia, conforme a lo dispuesto por el artículo 69 y 70 de dicho ordenamiento legal.
19.   De conformidad con lo establecido en el artículo 5° de la Ley General de Desarrollo Forestal Sustentable:   "La propiedad de los recursos
forestales comprendidos dentro del territorio nacional corresponde a los ejidos, las comunidades, pueblos y comunidades indígenas,
personas físicas y morales, la Federación, los Estados, el Distrito Federal y los Municipios que sean propietarios de los terrenos donde
aquéllos se ubiquen. Los procedimientos establecidos por esta Ley no alterarán el régimen de propiedad de dichos terrenos." Boulevard Durango 198, Colonia Jalisco, CP 34170, Durango, Dgo. www.semarnat.gob.mx
Tels: (618) 827 02 00; delegado@durango.semarnat.gob.mx   Página 
4 
DELEGACIÓN FEDERAL EN EL ESTADO DE DURANGO
OFICIO N° SG/130.2.2.2/002411/17
BITÁCORA: 10/C9-0197/09/17 
Durango, Durango, 02 de Octubre de 2017 
"2017, Año del Centenario de la Promulgación de la
Constitución Política de los Estados Unidos Mexicanos" A T E N T A M E N T E
EL DELEGADO FEDERAL
L.A.E. RICARDO EDMUNDO KARAM VON BERTRAB 
C.c.p.   L.R.I. NORA MAYRA LOERA DE LA PAZ.- Delegada Federal de PROFEPA.
LIC. JAIME RIVAS LOAIZA.- Secretario de Rec. Nat. Y Medio Amb. Del Gobierno del Estado Durango.
M.C. JOSE CRUZ CONTRERAS AVIÑA.- Encargado de la Oficina Regional de Santiago Papasquiaro, Dgo.
UAF SANTIAGO PAPASQUIARO S.C. Responsable Técnico.
archivo 
JLCG * AGOCH Boulevard Durango 198, Colonia Jalisco, CP 34170, Durango, Dgo. www.semarnat.gob.mx
Tels: (618) 827 02 00; delegado@durango.semarnat.gob.mx   Página 
5 ',
    '2026-12-10T17:31:04.424Z'::timestamptz, now())
  on conflict (user_id, workspace, id) do update set
    predio_id = excluded.predio_id, resolutivo_id = excluded.resolutivo_id, url = excluded.url,
    folio = excluded.folio, oficio = excluded.oficio, bitacora = excluded.bitacora, fecha = excluded.fecha, fecha_carga = excluded.fecha_carga,
    predio = excluded.predio, municipio = excluded.municipio, estado = excluded.estado, titular = excluded.titular,
    datum = excluded.datum, turno = excluded.turno, ciclo_corta = excluded.ciclo_corta,
    sistema_silvicola = excluded.sistema_silvicola, metodo = excluded.metodo, vigencia = excluded.vigencia,
    superficie_total_ha = excluded.superficie_total_ha, superficie_forestal_ha = excluded.superficie_forestal_ha,
    superficie_aprovechar_ha = excluded.superficie_aprovechar_ha, superficie_intervenir_ha = excluded.superficie_intervenir_ha,
    volumen_total_m3 = excluded.volumen_total_m3, responsable = excluded.responsable,
    registro_forestal = excluded.registro_forestal, martillo = excluded.martillo, monograma = excluded.monograma,
    codigo_identificacion = excluded.codigo_identificacion, especies = excluded.especies, normas = excluded.normas,
    areas_proteccion = excluded.areas_proteccion, observaciones = excluded.observaciones,
    origen = excluded.origen, texto = excluded.texto, updated_at = now();

  delete from public.rodal_autorizacion_anualidades
   where user_id = v_user and workspace = 'principal' and autorizacion_id = v_auth;
  insert into public.rodal_autorizacion_anualidades
    (user_id, workspace, autorizacion_id, anualidad, inicio, fin, especie, superficie_ha, volumen_m3, unidad)
  values
    (v_user, 'principal', v_auth, 1, '2017-10-02'::date, '2018-04-30'::date, 'Pinus spp.', 525.25, 10323, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 1, '2017-10-02'::date, '2018-04-30'::date, 'Quercus spp.', 525.25, 691, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 2, '2018-05-01'::date, '2018-12-31'::date, 'Pinus spp.', 227.51, 8397, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 2, '2018-05-01'::date, '2018-12-31'::date, 'Quercus spp.', 227.51, 280, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 3, '2019-01-01'::date, '2019-12-31'::date, 'Pinus spp.', 326.76, 11388, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 3, '2019-01-01'::date, '2019-12-31'::date, 'Quercus spp.', 326.76, 720, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 4, '2020-01-01'::date, '2020-12-31'::date, 'Pinus spp.', 350.21, 10570, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 4, '2020-01-01'::date, '2020-12-31'::date, 'Quercus spp.', 350.21, 1316, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 5, '2021-01-01'::date, '2021-12-31'::date, 'Pinus spp.', 454.05, 9661, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 5, '2021-01-01'::date, '2021-12-31'::date, 'Quercus spp.', 454.05, 891, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 6, '2022-01-01'::date, '2022-12-31'::date, 'Pinus spp.', 550.07, 8791, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 6, '2022-01-01'::date, '2022-12-31'::date, 'Quercus spp.', 550.07, 389, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 7, '2023-01-01'::date, '2023-12-31'::date, 'Pinus spp.', 343.89, 8146, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 7, '2023-01-01'::date, '2023-12-31'::date, 'Quercus spp.', 343.89, 833, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 8, '2024-01-01'::date, '2024-12-31'::date, 'Pinus spp.', 493.93, 8472, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 8, '2024-01-01'::date, '2024-12-31'::date, 'Quercus spp.', 493.93, 399, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 9, '2025-01-01'::date, '2025-12-31'::date, 'Pinus spp.', 282.07, 7645, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 9, '2025-01-01'::date, '2025-12-31'::date, 'Quercus spp.', 282.07, 737, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 10, '2026-01-01'::date, '2026-12-31'::date, 'Pinus spp.', 374.9, 9931, 'Metros cúbicos v.t.a.'),
    (v_user, 'principal', v_auth, 10, '2026-01-01'::date, '2026-12-31'::date, 'Quercus spp.', 374.9, 459, 'Metros cúbicos v.t.a.');
  update public.rodal_autorizacion_anualidades
     set clave = extract(year from inicio)::integer
   where user_id = v_user and workspace = 'principal' and autorizacion_id = v_auth and clave is null;

  delete from public.rodal_autorizacion_vertices
   where user_id = v_user and workspace = 'principal' and autorizacion_id = v_auth;
  insert into public.rodal_autorizacion_vertices
    (user_id, workspace, autorizacion_id, n, x, y)
  values
    (v_user, 'principal', v_auth, 1, 420506, 2761940),
    (v_user, 'principal', v_auth, 2, 420630, 2761640),
    (v_user, 'principal', v_auth, 3, 421527, 2759430),
    (v_user, 'principal', v_auth, 4, 426331, 2746340),
    (v_user, 'principal', v_auth, 5, 424646, 2746960),
    (v_user, 'principal', v_auth, 6, 424019, 2747190),
    (v_user, 'principal', v_auth, 7, 410445, 2752200),
    (v_user, 'principal', v_auth, 8, 408583, 2756940),
    (v_user, 'principal', v_auth, 9, 415294, 2759760);

  raise notice 'Autorización % cargada para el predio %', v_auth, v_predio;
end $$;

-- Verificación
select a.predio, a.resolutivo_id, a.vigencia, a.volumen_total_m3, count(y.*) as anualidades
from public.rodal_autorizaciones a
left join public.rodal_autorizacion_anualidades y
  on y.user_id = a.user_id and y.workspace = a.workspace and y.autorizacion_id = a.id
where a.id = 'auth-resolutivo20261210104343608maviseg0124'
group by a.predio, a.resolutivo_id, a.vigencia, a.volumen_total_m3;
