/* AeroLex Home Core Runtime — Extracted & Deferred for Core Web Vitals (LCP / INP / HTML Weight) */

/* ── Block 1 ── */
const WHATSAPP_NUMBER = "56950129843"; // WhatsApp oficial AeroLex
        const GITHUB_REPO_OWNER = "ilycons";
        const GITHUB_REPO_NAME = "AeroLex";

        // ── SISTEMA DE TELEMETRÍA Y ATRIBUCIÓN GOOGLE ADS & SEO ───────────────
        const _WA_LOG_URL = '/api/wa-contact';
        let _waSessionId = 'portal_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now();

        // ── ATRIBUCIÓN PERSISTENTE (Google Ads vs búsqueda orgánica vs directo) ──
        // Guarda en localStorage la primera visita, el último origen y el último clic
        // en un anuncio (gclid), de modo que un contacto futuro pueda atribuirse a la
        // campaña aunque el clic haya ocurrido días antes.
        const _ALX_ATTR_KEY = 'alx_attr';
        function _alxLoadAttr() {
            try { return JSON.parse(localStorage.getItem(_ALX_ATTR_KEY) || '{}') || {}; } catch (_) { return {}; }
        }
        function _alxSaveAttr(attr) {
            try { localStorage.setItem(_ALX_ATTR_KEY, JSON.stringify(attr)); } catch (_) {}
        }
        function _alxUpdateAttr(srcInfo) {
            try {
                const attr = _alxLoadAttr();
                const now = new Date().toISOString();
                if (!attr.firstSource) {
                    attr.firstSource = srcInfo.source;
                    attr.firstSeen = now;
                    attr.firstReferrer = (document.referrer || '').slice(0, 200);
                    attr.firstLanding = (window.location.pathname + window.location.search + window.location.hash).slice(0, 200);
                }
                attr.lastSource = srcInfo.source;
                attr.lastSeen = now;
                const gclid = srcInfo.gclid || sessionStorage.getItem('alx_gclid') || '';
                if (gclid) {
                    attr.gclid = String(gclid).slice(0, 150);
                    attr.adsAt = now;
                    if (!attr.adsFirst) attr.adsFirst = now;
                }
                const utm = srcInfo.utmCampaign || sessionStorage.getItem('alx_utm_campaign') || '';
                if (utm) attr.utmCampaign = String(utm).slice(0, 100);
                _alxSaveAttr(attr);
            } catch (_) {}
        }
        function _alxAttrPayload() {
            const a = _alxLoadAttr();
            return {
                first_source: a.firstSource || '',
                first_seen: a.firstSeen || '',
                first_referrer: a.firstReferrer || '',
                first_landing: a.firstLanding || '',
                last_source: a.lastSource || '',
                last_seen: a.lastSeen || '',
                gclid: a.gclid || '',
                ads_at: a.adsAt || '',
                ads_first: a.adsFirst || '',
                utm_campaign: a.utmCampaign || ''
            };
        }

        const AeroLexTelemetry = (function() {
            const ENDPOINT = '/api/telemetry';
            let sessionId = sessionStorage.getItem('alx_telemetry_sid');
            if (!sessionId) {
                sessionId = 'sid_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now();
                sessionStorage.setItem('alx_telemetry_sid', sessionId);
            }

            // Detección de Origen de Tráfico (Google Ads vs Orgánico vs Directo)
            function detectSource() {
                try {
                    const params = new URLSearchParams(window.location.search);
                    const gclid = params.get('gclid') || params.get('gbraid') || params.get('wbraid');
                    const utmSource = params.get('utm_source');
                    const utmCampaign = params.get('utm_campaign');

                    if (gclid) {
                        sessionStorage.setItem('alx_traffic_src', 'google_ads');
                        sessionStorage.setItem('alx_gclid', gclid);
                        if (utmCampaign) sessionStorage.setItem('alx_utm_campaign', utmCampaign);
                        return { source: 'google_ads', gclid, utmCampaign };
                    }

                    if (utmSource && utmSource.toLowerCase().includes('google')) {
                        sessionStorage.setItem('alx_traffic_src', 'google_ads');
                        sessionStorage.setItem('alx_utm_campaign', utmCampaign || 'google_campaign');
                        return { source: 'google_ads', gclid: '', utmCampaign: utmCampaign || 'utm_google' };
                    }

                    const cachedSrc = sessionStorage.getItem('alx_traffic_src');
                    if (cachedSrc) {
                        return {
                            source: cachedSrc,
                            gclid: sessionStorage.getItem('alx_gclid') || '',
                            utmCampaign: sessionStorage.getItem('alx_utm_campaign') || ''
                        };
                    }

                    // Detección de Google Orgánico (Buscador google.cl / google.com)
                    const ref = document.referrer || '';
                    if (ref.includes('google.') || ref.includes('android-app://com.google.android.googlequicksearchbox')) {
                        sessionStorage.setItem('alx_traffic_src', 'google_organic');
                        return { source: 'google_organic', gclid: '', utmCampaign: '' };
                    }

                    return { source: 'direct_other', gclid: '', utmCampaign: '' };
                } catch (_) {
                    return { source: 'direct_other', gclid: '', utmCampaign: '' };
                }
            }

            function getDevice() {
                const w = window.innerWidth;
                const ua = navigator.userAgent || '';
                if (/Mobi|Android|iPhone|iPod/i.test(ua) || w < 768) return 'movil';
                if (/iPad|Tablet/i.test(ua) || (w >= 768 && w < 1024)) return 'tablet';
                return 'desktop';
            }

            const trafficInfo = detectSource();
            _alxUpdateAttr(trafficInfo);

            function track(eventType, detail) {
                try {
                    const attr = _alxLoadAttr();
                    const payload = {
                        session_id: sessionId,
                        source: trafficInfo.source,
                        gclid: trafficInfo.gclid || sessionStorage.getItem('alx_gclid') || '',
                        utm_campaign: trafficInfo.utmCampaign || sessionStorage.getItem('alx_utm_campaign') || '',
                        event: eventType,
                        detail: String(detail || '').slice(0, 500),
                        device: getDevice(),
                        path: window.location.pathname + window.location.hash,
                        referrer: document.referrer ? document.referrer.slice(0, 200) : '',
                        first_source: attr.firstSource || '',
                        first_seen: attr.firstSeen || '',
                        ads_at: attr.adsAt || ''
                    };

                    // Respaldo en localStorage de los últimos 50 eventos locales
                    try {
                        const local = JSON.parse(localStorage.getItem('alx_local_events') || '[]');
                        local.unshift({ ...payload, timestamp: new Date().toISOString() });
                        if (local.length > 50) local.length = 50;
                        localStorage.setItem('alx_local_events', JSON.stringify(local));
                    } catch (_) {}

                    fetch(ENDPOINT, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload),
                        keepalive: true
                    }).catch(() => {});
                } catch (_) {}
            }

            // Registrar visita inicial (1 vez por sesión)
            if (!sessionStorage.getItem('alx_visit_tracked')) {
                sessionStorage.setItem('alx_visit_tracked', '1');
                const srcLabel = trafficInfo.source === 'google_ads' ? 'Google Ads' : (trafficInfo.source === 'google_organic' ? 'Google Orgánico' : 'Directo/Otro');
                track('visita', `Visita detectada desde ${srcLabel}${trafficInfo.gclid ? ' (GCLID: ' + trafficInfo.gclid.slice(0, 10) + '...)' : ''}`);
            }

            return {
                track,
                getSource: () => trafficInfo.source,
                getGclid: () => trafficInfo.gclid
            };
        })();

        // Refuerzo: adjunta la atribución a CUALQUIER POST a /api/wa-contact
        // (cubre también los envíos del widget externo del chatbot).
        (function() {
            const _origFetch = window.fetch.bind(window);
            window.fetch = function(input, init) {
                try {
                    const url = typeof input === 'string' ? input : (input && input.url) || '';
                    const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
                    if (url.indexOf('/api/wa-contact') !== -1 && method === 'POST' && init && typeof init.body === 'string') {
                        const body = JSON.parse(init.body);
                        if (body && typeof body === 'object' && !body.attribution) {
                            body.attribution = _alxAttrPayload();
                            init = Object.assign({}, init, { body: JSON.stringify(body) });
                        }
                    }
                } catch (_) {}
                return _origFetch(input, init);
            };
        })();

        // Listener global para capturar cualquier clic en botones de WhatsApp
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('a[href*="wa.me"], a[href*="whatsapp"], button, .service-widget');
            if (!btn) return;
            const href = btn.getAttribute('href') || '';
            const txt = (btn.innerText || '').replace(/\s+/g, ' ').trim();
            if (href.includes('wa.me') || href.includes('whatsapp') || txt.includes('Abogado de Turno') || (btn.onclick && String(btn.onclick).includes('contactDirect'))) {
                AeroLexTelemetry.track('whatsapp_click', `Botón: "${txt.slice(0, 45)}" | Destino: ${href.slice(0, 50) || 'WhatsApp Directo'}`);
            }
        }, { capture: true });

        // Listener para registrar aperturas de preguntas en el FAQ
        document.addEventListener('toggle', (e) => {
            if (e.target && e.target.tagName === 'DETAILS' && e.target.open) {
                const summaryText = e.target.querySelector('summary')?.innerText?.replace(/\s+/g, ' ').trim() || 'Pregunta FAQ';
                AeroLexTelemetry.track('faq_open', `FAQ leída: ${summaryText.slice(0, 100)}`);
            }
        }, { capture: true });

        function logWhatsAppContact(topic, message, caseCode) {
            try {
                AeroLexTelemetry.track('whatsapp_click', `Tema: ${topic} | Msg: ${String(message || '').slice(0, 80)}`);
                fetch(_WA_LOG_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        source: AeroLexTelemetry.getSource() === 'google_ads' ? 'google_ads' : 'portal',
                        origin: window.location.href,
                        topic: String(topic || 'contacto_web').slice(0, 200),
                        message: String(message || '').slice(0, 500),
                        caseCode: caseCode || null,
                        sessionId: _waSessionId,
                        attribution: _alxAttrPayload()
                    }),
                    keepalive: true
                }).catch(() => {});
            } catch (_) {}
        }

        // ═════════════════════════════════════════════════════════════════════
        // CONTROL DE MENÚ MÓVIL GENERAL
        // ═════════════════════════════════════════════════════════════════════
        function toggleMobileMenu() {
            const menu = document.getElementById('mobile-menu');
            if (!menu) return;
            if (menu.classList.contains('translate-x-full')) {
                menu.classList.remove('translate-x-full');
                document.body.style.overflow = 'hidden'; 
            } else {
                menu.classList.add('translate-x-full');
                document.body.style.overflow = ''; 
            }
        }

        // =========================================================================================
        // 1. BASE DE DATOS ESTRUCTURAL
        // =========================================================================================
        const db = {
            legal: [
                { id: 'cat_civil', title: 'Derecho Civil', icon: 'fa-file-signature', desc: 'Regulación patrimonial y obligaciones.', items: [
                    { id: 'civ_contrato', title: "Redacción/revisión contratos", desc: "Acuerdos preventivos y seguros." },
                    { id: 'civ_cobranza', title: "Cobranza judicial/extra", desc: "Recuperación de deudas." },
                    { id: 'civ_juicios', title: "Juicios ordinarios/ejecutivos", desc: "Litigación patrimonial." },
                    { id: 'civ_indem', title: "Indemnización perjuicios", desc: "Reparación de daños." },
                    { id: 'civ_resp', title: "Responsabilidad contractual", desc: "Análisis de incumplimientos." },
                    { id: 'civ_presc', title: "Prescripción adquisitiva", desc: "Consolidación de dominio." },
                    { id: 'civ_serv', title: "Servidumbres", desc: "Constitución de gravámenes." },
                    { id: 'civ_posesion', title: "Acciones posesorias", desc: "Protección frente a turbaciones." }
                ]},
                { id: 'cat_inmob', title: 'Derecho Inmobiliario', icon: 'fa-city', desc: 'Seguridad jurídica en bienes raíces.', items: [
                    { id: 'inm_titulos', title: "Estudios de títulos", desc: "Auditoría registral preventiva." },
                    { id: 'inm_compra', title: "Compraventa inmuebles", desc: "Gestión desde promesa hasta CBR." },
                    { id: 'inm_reg', title: "Regularización propiedades", desc: "Saneamiento pequeña propiedad." },
                    { id: 'inm_saneamiento', title: "Saneamiento títulos", desc: "Corrección de vicios formales." },
                    { id: 'inm_subdiv', title: "Subdivisiones prediales", desc: "División legal y topográfica." },
                    { id: 'inm_serv', title: "Constitución servidumbres", desc: "Formalización de tránsitos." },
                    { id: 'inm_asesoria', title: "Asesoría inmobiliaria", desc: "Consultoría de proyectos urbanos." }
                ]},
                { id: 'cat_comercial', title: 'Derecho Comercial', icon: 'fa-briefcase', desc: 'Estructuración societaria corporativa.', items: [
                    { id: 'com_const', title: "Constitución sociedades", desc: "Creación de vehículos jurídicos." },
                    { id: 'com_mod', title: "Modificaciones societarias", desc: "Transformaciones/aumentos capital." },
                    { id: 'com_fus', title: "Fusiones y adquisiciones", desc: "Procesos complejos de M&A." },
                    { id: 'com_pacto', title: "Pactos de accionistas", desc: "Regulación de gobiernos corporativos." },
                    { id: 'com_contratos', title: "Contratos comerciales", desc: "Distribución y franquicias." },
                    { id: 'com_cobro', title: "Cobranza empresarial", desc: "Recuperación de flujos B2B." },
                    { id: 'com_due', title: "Due diligence", desc: "Auditoría preventiva 360º." },
                    { id: 'com_gob', title: "Gobierno corporativo", desc: "Implementación de directivas." }
                ]},
                { id: 'cat_laboral', title: 'Derecho Laboral', icon: 'fa-user-tie', desc: 'Asesoría y defensa del trabajo.', items: [
                    { id: 'lab_empleador', title: "Asesoría a empleadores", desc: "Consultoría en contratación." },
                    { id: 'lab_defensa', title: "Defensa laboral", desc: "Representación en juicios complejos." },
                    { id: 'lab_despido', title: "Despidos", desc: "Ejecución/impugnación desvinculaciones." },
                    { id: 'lab_tutela', title: "Tutela laboral", desc: "Defensa por vulneración derechos." },
                    { id: 'lab_accidente', title: "Accidentes del trabajo", desc: "Blindaje ante siniestralidad." },
                    { id: 'lab_auditoria', title: "Auditorías laborales", desc: "Revisión cumplimiento normativo." },
                    { id: 'lab_negociacion', title: "Negociación laboral", desc: "Manejo de negociación colectiva." }
                ]},
                { id: 'cat_admin', title: 'Derecho Administrativo', icon: 'fa-university', desc: 'Representación frente al Estado.', items: [
                    { id: 'adm_recurso', title: "Recursos administrativos", desc: "Impugnación de actos del Estado." },
                    { id: 'adm_sancion', title: "Procedimientos sancionatorios", desc: "Defensa ante multas y sumarios." },
                    { id: 'adm_licita', title: "Licitaciones públicas", desc: "Asesoría en adjudicación." },
                    { id: 'adm_compra', title: "Compras públicas", desc: "Gestión contratos con Estado." },
                    { id: 'adm_reclamo', title: "Reclamos ante organismos", desc: "Representación Contraloría/Superintendencias." },
                    { id: 'adm_transp', title: "Solicitudes transparencia", desc: "Exigencia información pública." }
                ]},
                { id: 'cat_amb', title: 'Derecho Ambiental', icon: 'fa-leaf', desc: 'Viabilidad de proyectos y defensa ecológica.', items: [
                    { id: 'amb_asesoria', title: "Asesoría ambiental", desc: "Acompañamiento en el SEIA." },
                    { id: 'amb_cumple', title: "Cumplimiento normativo", desc: "Adaptación exigencias vigentes." },
                    { id: 'amb_proce', title: "Procedimientos fiscalizadores", desc: "Representación ante la SMA." },
                    { id: 'amb_denuncia', title: "Denuncias ambientales", desc: "Defensa ante acusaciones impacto." },
                    { id: 'amb_dano', title: "Daño ambiental", desc: "Litigación en tribunales ambientales." }
                ]},
                { id: 'cat_fam', title: 'Derecho de Familia', icon: 'fa-users', desc: 'Soluciones para protección de patrimonio.', items: [
                    { id: 'fam_divorcio', title: "Divorcios", desc: "Mutuo acuerdo y unilaterales." },
                    { id: 'fam_alimento', title: "Alimentos", desc: "Fijación, rebaja y apremios." },
                    { id: 'fam_cuidado', title: "Cuidado personal", desc: "Juicios de tuición." },
                    { id: 'fam_visita', title: "Relación directa regular", desc: "Régimen de visitas." },
                    { id: 'fam_compen', title: "Compensación económica", desc: "Exigencia o blindaje." },
                    { id: 'fam_vif', title: "Violencia intrafamiliar", desc: "Medidas cautelares urgentes." }
                ]},
                { id: 'cat_suce', title: 'Derecho Sucesorio', icon: 'fa-scroll', desc: 'Resolución transmisión de patrimonio.', items: [
                    { id: 'suc_posesion', title: "Posesiones efectivas", desc: "Apertura de la sucesión." },
                    { id: 'suc_herencia', title: "Herencias", desc: "Asesoría aceptación/inventario." },
                    { id: 'suc_particion', title: "Particiones", desc: "Liquidación y distribución bienes." },
                    { id: 'suc_test', title: "Testamentos", desc: "Redacción últimas voluntades." },
                    { id: 'suc_litigio', title: "Litigios hereditarios", desc: "Petición herencia y nulidades." }
                ]},
                { id: 'cat_liti', title: 'Litigación y Defensa', icon: 'fa-balance-scale-right', desc: 'Defensa implacable en tribunales.', items: [
                    { id: 'lit_rep', title: "Representación tribunales", desc: "Patrocinio en todas instancias." },
                    { id: 'lit_patro', title: "Patrocinio y poder", desc: "Asunción representación formal." },
                    { id: 'lit_civil', title: "Juicios civiles", desc: "Procedimientos patrimoniales." },
                    { id: 'lit_laboral', title: "Juicios laborales", desc: "Litigación sede laboral." },
                    { id: 'lit_ejecutivo', title: "Juicios ejecutivos", desc: "Defensa contra embargos." },
                    { id: 'lit_protec', title: "Recursos protección", desc: "Acciones emergencia (30 días)." },
                    { id: 'lit_amparo', title: "Recursos amparo", desc: "Acción vulneración libertad." },
                    { id: 'lit_apela', title: "Recursos apelación", desc: "Cortes de Apelaciones y Suprema." },
                    { id: 'lit_admin', title: "Defensa administrativa", desc: "Representación sumarios Estado." }
                ]},
                { id: 'cat_med', title: 'Mediación y Negociación', icon: 'fa-handshake', desc: 'Resolución de conflictos extrajudiciales.', items: [
                    { id: 'med_negocia', title: "Negociación extrajudicial", desc: "Intervención prevenir litigios." },
                    { id: 'med_resolu', title: "Resolución de conflictos", desc: "Vías alternativas (ADR)." },
                    { id: 'med_priv', title: "Mediación privada", desc: "Destrabar disputas comerciales." },
                    { id: 'med_acuerdo', title: "Acuerdos transaccionales", desc: "Extinguir litigios con concesiones." },
                    { id: 'med_deuda', title: "Reestructuración deudas", desc: "Negociación de pasivos/bancos." }
                ]}
            ],
            tech: [
                { id: 'cat_comp', title: 'Compliance y Empresas', icon: 'fa-shield-halved', desc: 'Gerencia legal y prevención de riesgos.', items: [
                    { id: 'emp_gerencia', title: "Gerencia legal externa", desc: "Dirección jurídica externalizada." },
                    { id: 'emp_compliance', title: "Compliance corporativo", desc: "Políticas ética y cumplimiento." },
                    { id: 'emp_delito', title: "Modelos prevención delitos", desc: "Matrices Ley 20.393." },
                    { id: 'emp_auditoria', title: "Auditorías legales", desc: "Revisión estado compañía." },
                    { id: 'emp_riesgo', title: "Gestión de riesgos legales", desc: "Mitigación contingencias operativas." },
                    { id: 'emp_datos', title: "Protección datos personales", desc: "Adecuación normativas privacidad." },
                    { id: 'emp_norma', title: "Cumplimiento normativo", desc: "Alineación exigencias sectoriales." },
                    { id: 'emp_investiga', title: "Investigación interna", desc: "Sumarios corporativos." },
                    { id: 'emp_due', title: "Due diligence empresarial", desc: "Procesos compra/fusión." },
                    { id: 'emp_perma', title: "Asesoría permanente", desc: "Acompañamiento corporativo mensual." },
                    { id: 'emp_contrato', title: "Gestión de contratos", desc: "Auditoría del ciclo de vida." },
                    { id: 'emp_cobro', title: "Cobranza corporativa", desc: "Recuperación cartera B2B." },
                    { id: 'emp_activo', title: "Regularización activos", desc: "Saneamiento industrial." }
                ]},
                { id: 'cat_dro_liti', title: 'Drones: Litigios', icon: 'fa-drone', desc: 'Captura audiovisual para tribunales.', items: [
                    { id: 'dro_predio', title: "Inspección de predios", desc: "Evaluación para conflictos territoriales." },
                    { id: 'dro_audio', title: "Registro audiovisual", desc: "Video 4K georreferenciado." },
                    { id: 'dro_deslinde', title: "Verificación deslindes", desc: "Constatación aérea límites." },
                    { id: 'dro_conflicto', title: "Conflictos propiedad", desc: "Evidencia judicial usurpaciones." },
                    { id: 'dro_ocupa', title: "Ocupaciones irregulares", desc: "Evidencia tomas terreno." },
                    { id: 'dro_dano_amb', title: "Daños ambientales", desc: "Magnitud derrames o alteraciones." },
                    { id: 'dro_peritaje', title: "Peritajes apoyo judicial", desc: "Informes técnicos visuales sala." }
                ]},
                { id: 'cat_foto', title: 'Fotogrametría', icon: 'fa-layer-group', desc: 'Mapeo espacial 3D y cálculo superficies.', items: [
                    { id: 'fot_orto', title: "Ortomosaicos", desc: "Mapas 2D ultra alta resolución." },
                    { id: 'fot_3d', title: "Modelos 3D", desc: "Reconstrucción digital volumétrica." },
                    { id: 'fot_area', title: "Cálculo de superficies", desc: "Determinación matemática exacta." },
                    { id: 'fot_obra', title: "Seguimiento de obras", desc: "Contraste técnico diseño/terreno." },
                    { id: 'fot_info', title: "Informes técnicos", desc: "Documentación topográfica probatoria." },
                    { id: 'fot_proceso', title: "Documentación procesal", desc: "Traducción técnica a lenguaje legal." }
                ]}
            ]
        };

        // =========================================================================================
        // 2. SISTEMA VIVO DE RASTREO (FETCH DESDE GITHUB API / LOCAL FALLBACK)
        // =========================================================================================
        let casesDB = {
            "ALX-2026-01": {
                materia: "Compraventa Inmobiliaria",
                tribunal: "Conservador de Bienes Raíces - Puerto Montt",
                rit: "Carpeta Interna N° 4592-2026",
                detalle: "Inmueble: Los Notros 455, Puerto Montt. Documentos base validados.",
                estadoActual: 2, 
                steps: [
                    { title: "Recopilación de Antecedentes", date: "01 Jun 2026", done: true },
                    { title: "Estudio de Títulos Aprobado", date: "10 Jun 2026", done: true },
                    { title: "Inscripción en Conservador (CBR)", date: "En trámite actual", done: false },
                    { title: "Entrega Copias Autorizadas a Cliente", date: "Pendiente", done: false }
                ]
            }
        };

        async function syncLiveCases() {
            // Desactivado en Fase 1: el respaldo cases.json no debe
            // descargarse al navegador ni usarse para mostrar expedientes
            // sin PIN verificado. La consulta autenticada usa /api/cases.
            return;
        }

        // =========================================================================================
        // 3. MOTOR DE TRIAGE JEDI
        // =========================================================================================
        const flows = {
            // CIVIL
            civ_contrato: { q: "¿Qué tipo de contrato desea redactar o revisar?", o: [{l:"Arrendamiento/Inmuebles", n:"_docs"}, {l:"Prestación Servicios/Laboral", n:"_docs"}, {l:"Comercial/Societario", n:"_docs"}] },
            civ_cobranza: { q: "¿Qué documento respalda la deuda a cobrar?", o: [{l:"Factura/Pagaré/Cheque", n:"_urg"}, {l:"Contrato firmado/Sentencia", n:"_urg"}, {l:"Sin documento formal", n:"_urg"}] },
            civ_juicios: { q: "¿En qué posición se encuentra en este litigio civil?", o: [{l:"Quiero demandar", n:"_docs"}, {l:"Fui demandado (Tengo plazo)", n:"_urg"}] },
            civ_indem: { q: "¿Cuál es el origen principal del daño sufrido?", o: [{l:"Negligencia o Accidente", n:"_docs"}, {l:"Incumplimiento de contrato", n:"_docs"}, {l:"Delito penal/civil", n:"_urg"}] },
            civ_resp: { q: "¿Existe un contrato formal firmado entre las partes previo al incumplimiento?", o: [{l:"Sí, hay contrato", n:"_urg"}, {l:"No, es extracontractual", n:"_urg"}] },
            civ_presc: { q: "¿Cuántos años de posesión material, pacífica y continua tiene sobre la propiedad?", o: [{l:"Menos de 5 años", n:"_docs"}, {l:"De 5 a 10 años (Regular)", n:"_docs"}, {l:"Más de 10 años (Irregular)", n:"_docs"}] },
            civ_serv: { q: "¿Qué tipo de servidumbre necesita constituir o regularizar?", o: [{l:"Tránsito o Paso", n:"_docs"}, {l:"Acueducto o Aguas", n:"_docs"}, {l:"Eléctrica u otra", n:"_docs"}] },
            civ_posesion: { q: "¿Qué tipo de turbación material está sufriendo su propiedad?", o: [{l:"Ocupación ilegal/Toma", n:"_urg"}, {l:"Alteración de deslindes/cercos", n:"_docs"}, {l:"Obra nueva vecina que afecta", n:"_urg"}] },

            // INMOBILIARIO
            inm_titulos: { q: "¿El estudio de títulos es para un predio urbano o rural?", o: [{l:"Urbano", n:"_docs"}, {l:"Rural/Agrícola", n:"_docs"}] },
            inm_compra: { q: "¿Cómo se financiará la operación de compraventa?", o: [{l:"Contado (Fondos propios)", n:"_docs"}, {l:"Crédito Hipotecario/Mutuo", n:"_docs"}] },
            inm_reg: { q: "¿El terreno a regularizar por Bienes Nacionales (DL 2.695) tiene límites claros y cercados?", o: [{l:"Sí, totalmente materializados", n:"_docs"}, {l:"No, límites difusos o abiertos", n:"_docs"}] },
            inm_saneamiento: { q: "¿Cuál es el defecto principal del título actual que requiere sanear?", o: [{l:"Loteo irregular o 'brujo'", n:"_urg"}, {l:"Inscripción superpuesta", n:"_docs"}, {l:"Problema no resuelto de herencia", n:"_docs"}] },
            inm_subdiv: { q: "Para predios rurales (DL 3.516), ¿las parcelas resultantes tendrán al menos 5.000 m²?", o: [{l:"Sí, 5.000 m² o más", n:"_docs"}, {l:"No, menos de 5.000 m²", n:"_docs"}, {l:"Mi predio es URBANO", n:"_docs"}] },
            inm_serv: { q: "¿La servidumbre se acordará voluntariamente con el vecino o requiere ser forzada por un juez?", o: [{l:"Voluntaria (Mutuo acuerdo)", n:"_docs"}, {l:"Forzosa (Litigio Judicial)", n:"_urg"}] },
            inm_asesoria: { q: "¿Qué tipo de proyecto inmobiliario requiere analizar legalmente?", o: [{l:"Loteo o Parcelación rural", n:"_docs"}, {l:"Edificio o Condominio urbano", n:"_docs"}, {l:"Comercial, Industrial o Minero", n:"_docs"}] },

            // COMERCIAL
            com_const: { q: "¿Qué estructura societaria se adapta mejor a su modelo de negocio?", o: [{l:"SpA (Acciones, ideal startups)", n:"_docs"}, {l:"Responsabilidad Limitada", n:"_docs"}, {l:"EIRL o Necesito asesoría", n:"_docs"}] },
            com_mod: { q: "¿Qué modificación principal requiere realizar en los estatutos actuales?", o: [{l:"Ingreso o Salida de socios", n:"_docs"}, {l:"Aumento o Disminución de capital", n:"_docs"}, {l:"Cambio Objeto/Administración", n:"_docs"}] },
            com_fus: { q: "¿Cuál es el rango de facturación anual conjunto estimado de las empresas involucradas?", o: [{l:"Micro o Pequeña (Menos 25k UF)", n:"_docs"}, {l:"Mediana Empresa", n:"_docs"}, {l:"Gran Empresa", n:"_docs"}] },
            com_pacto: { q: "¿Qué aspecto crítico desea regular con mayor urgencia en el pacto de accionistas?", o: [{l:"Cláusulas salida (Drag/Tag Along)", n:"_docs"}, {l:"Control, vetos y administración", n:"_docs"}, {l:"Política de dividendos", n:"_docs"}] },
            com_contratos: { q: "¿El contrato mercantil involucra operaciones u obligaciones con empresas extranjeras?", o: [{l:"Sí, es de carácter internacional", n:"_docs"}, {l:"No, operación netamente nacional", n:"_docs"}] },
            com_cobro: { q: "¿Las facturas impagas cuentan con acuse de recibo en el portal del SII (Mérito ejecutivo)?", o: [{l:"Sí, están cedibles/listas para cobro", n:"_urg"}, {l:"No estoy seguro o son cheques", n:"_docs"}] },
            com_due: { q: "¿El Due Diligence legal es previo a una compra (M&A) o para una auditoría de control interno?", o: [{l:"Compra/Inversión (Buy-side)", n:"_docs"}, {l:"Venta (Sell-side)", n:"_docs"}, {l:"Solo Control Interno", n:"_docs"}] },
            com_gob: { q: "¿La empresa cuenta actualmente con un Directorio formal y estatutos de funcionamiento claros?", o: [{l:"Sí, buscamos optimizarlo", n:"_docs"}, {l:"No, queremos implementarlo 0", n:"_docs"}] },

            // LABORAL
            lab_empleador: { q: "¿Cuántos trabajadores bajo subordinación tiene su empresa actualmente?", o: [{l:"1 a 49 (Reglas generales)", n:"_urg"}, {l:"50 a 199 (Exigencias mayores)", n:"_urg"}, {l:"200 o más (Sindicatos/Comités)", n:"_urg"}] },
            lab_defensa: { q: "¿Ya fue notificado formalmente por el tribunal o es una citación a comparendo en la Dirección del Trabajo?", o: [{l:"Notificado por Tribunal (HAY PLAZO)", n:"_urg"}, {l:"Citación a la DT (Administrativa)", n:"_urg"}] },
            lab_despido: { q: "Sobre su despido: ¿Firmó el finiquito ante notario? (Recuerde: el plazo de demanda laboral caduca a los 60 días).", o: [{l:"No he firmado nada", n:"_urg"}, {l:"Firmé CON reserva de derechos", n:"_urg"}, {l:"Firmé SIN reserva (Difícil)", n:"_urg"}] },
            lab_tutela: { q: "¿Qué derecho fundamental constitucional considera que fue vulnerado por el empleador?", o: [{l:"Discriminación o Acoso", n:"_urg"}, {l:"Garantía de indemnidad (Represalias)", n:"_urg"}, {l:"Honra o Vida Privada", n:"_urg"}] },
            lab_accidente: { q: "¿El accidente fue calificado como 'Laboral' o 'De Trayecto' por la mutualidad (ACHS, MUSEG, IST)?", o: [{l:"Sí, calificado laboralmente", n:"_docs"}, {l:"No, fue rechazado (Ley SANNA/ISAPRE)", n:"_docs"}] },
            lab_auditoria: { q: "¿La auditoría se requiere por una fiscalización en curso de la Inspección del Trabajo o es preventiva?", o: [{l:"Fiscalización en curso (Urgente)", n:"_urg"}, {l:"Auditoría corporativa preventiva", n:"_docs"}] },
            lab_negociacion: { q: "¿Existe actualmente un sindicato conformado y activo en la empresa?", o: [{l:"Sí, negociamos con Sindicato", n:"_docs"}, {l:"No, son grupos negociadores", n:"_docs"}] },

            // ADMINISTRATIVO
            adm_recurso: { q: "¿Hace cuántos días hábiles (lunes a viernes) fue notificado el acto del Estado que desea impugnar?", o: [{l:"Menos de 5 días (Ley 19.880)", n:"_urg"}, {l:"Entre 5 y 30 días", n:"_urg"}, {l:"Más de 30 días", n:"_urg"}] },
            adm_sancion: { q: "¿En qué etapa procesal se encuentra el sumario o procedimiento sancionatorio?", o: [{l:"Investigación preliminar", n:"_docs"}, {l:"Formulación de cargos (Defensa)", n:"_urg"}, {l:"Resolución final con Multa", n:"_urg"}] },
            adm_licita: { q: "¿En qué etapa del portal Mercado Público se encuentra la licitación en cuestión?", o: [{l:"Estudio de bases / Preguntas", n:"_urg"}, {l:"Evaluación de ofertas", n:"_docs"}, {l:"Reclamo por Adjudicación", n:"_urg"}] },
            adm_compra: { q: "¿El conflicto se enmarca en un Convenio Marco de ChileCompra o en una licitación pública tradicional?", o: [{l:"Convenio Marco", n:"_docs"}, {l:"Licitación Pública tradicional", n:"_docs"}, {l:"Trato Directo", n:"_docs"}] },
            adm_reclamo: { q: "¿A qué organismo estatal fiscalizador central desea elevar el reclamo?", o: [{l:"Contraloría General (CGR)", n:"_docs"}, {l:"Superintendencia específica", n:"_docs"}, {l:"Municipalidad o DOM", n:"_docs"}] },
            adm_transp: { q: "¿La institución denegó explícitamente la información o simplemente vencieron los 20 días sin respuesta?", o: [{l:"Denegación formal mediante oficio", n:"_urg"}, {l:"Silencio administrativo (Venció plazo)", n:"_urg"}] },

            // AMBIENTAL
            amb_asesoria: { q: "¿El proyecto requiere ingresar al SEIA mediante Estudio (EIA - Mayor impacto) o Declaración (DIA)?", o: [{l:"Estudio de Impacto Ambiental (EIA)", n:"_docs"}, {l:"Declaración de Impacto (DIA)", n:"_docs"}, {l:"Consulta de Pertinencia", n:"_docs"}] },
            amb_cumple: { q: "¿Su proyecto o empresa cuenta con una Resolución de Calificación Ambiental (RCA) aprobada que deba auditarse?", o: [{l:"Sí, RCA vigente", n:"_docs"}, {l:"No, está en etapa de tramitación", n:"_docs"}] },
            amb_proce: { q: "¿La fiscalización o formulación de cargos fue iniciada por la Superintendencia del Medio Ambiente (SMA)?", o: [{l:"Sí, directamente por la SMA", n:"_urg"}, {l:"Por Seremi de Salud / Otro", n:"_urg"}] },
            amb_denuncia: { q: "¿A qué organismo desea dirigir la denuncia por la infracción o contaminación ambiental?", o: [{l:"SMA (Superintendencia)", n:"_docs"}, {l:"Brigada Delitos Ambientales (PDI)", n:"_urg"}, {l:"Municipalidad local", n:"_docs"}] },
            amb_dano: { q: "¿Busca interponer una demanda por reparación de daño ambiental ante el Tribunal Ambiental respectivo?", o: [{l:"Sí, quiero demandar reparación", n:"_urg"}, {l:"Fui demandado (Necesito defensa)", n:"_urg"}] },

            // FAMILIA
            fam_divorcio: { q: "¿Qué tipo de divorcio corresponde legalmente a su caso?", o: [{l:"Mutuo Acuerdo (Rápido)", n:"_docs"}, {l:"Unilateral (Más de 3 años separados)", n:"_docs"}, {l:"Culposo (Faltas graves/VIF)", n:"_urg"}] },
            fam_alimento: { q: "¿Qué acción legal de pensión de alimentos necesita realizar?", o: [{l:"Demandar pensión nueva", n:"_docs"}, {l:"Aumentar / Rebajar actual", n:"_docs"}, {l:"Apremios por NO PAGO (Arrestos)", n:"_urg"}] },
            fam_cuidado: { q: "¿Actualmente los menores de edad viven físicamente de forma permanente con usted?", o: [{l:"Sí, viven conmigo", n:"_docs"}, {l:"No, viven con el otro progenitor", n:"_urg"}, {l:"No, están con un tercero (Abuelos)", n:"_urg"}] },
            fam_visita: { q: "¿Existe actualmente un régimen de visitas fijado por un juez o mediación que se esté incumpliendo?", o: [{l:"Sí, está fijado y hay incumplimiento", n:"_urg"}, {l:"No, hay que establecerlo de cero", n:"_docs"}] },
            fam_compen: { q: "¿Usted se dedicó al cuidado de los hijos/hogar y no pudo trabajar (o lo hizo menos) durante el matrimonio?", o: [{l:"Sí, dedicación exclusiva al hogar", n:"_docs"}, {l:"Trabajé, pero menos que mi cónyuge", n:"_docs"}, {l:"Ambos trabajamos por igual", n:"_docs"}] },
            fam_vif: { q: "⚠️ ATENCIÓN: ¿Existen lesiones físicas constatadas en un CESFAM/Hospital o medidas cautelares previas?", o: [{l:"Sí, hay constatación/partes policiales", n:"_urg"}, {l:"Hay violencia psicológica demostrable", n:"_urg"}, {l:"Fui denunciado injustamente (Defensa)", n:"_urg"}] },

            // SUCESORIO
            suc_posesion: { q: "¿El familiar fallecido dejó algún testamento firmado y protocolizado en notaría?", o: [{l:"Sí (Se tramita en Tribunales)", n:"_docs"}, {l:"No (Se tramita en Registro Civil)", n:"_docs"}] },
            suc_herencia: { q: "¿Busca aceptar la herencia con 'Beneficio de Inventario' (para no heredar deudas) o repudiarla por completo?", o: [{l:"Aceptar con beneficio de inventario", n:"_docs"}, {l:"Repudiar (Rechazar) la herencia", n:"_urg"}] },
            suc_particion: { q: "¿Los herederos están 100% de acuerdo en cómo vender o adjudicarse las propiedades heredadas?", o: [{l:"Sí, hay acuerdo total", n:"_docs"}, {l:"No, necesitamos un Juez Árbitro", n:"_urg"}] },
            suc_test: { q: "¿Desea redactar un testamento 'Abierto' (conocido por testigos) o 'Cerrado' (secreto hasta fallecer) ante notario?", o: [{l:"Testamento Abierto", n:"_docs"}, {l:"Testamento Cerrado", n:"_docs"}] },
            suc_litigio: { q: "¿Cuál es la naturaleza principal del litigio o problema hereditario?", o: [{l:"Fui excluido injustamente (Petición)", n:"_urg"}, {l:"El testamento es inválido (Nulidad)", n:"_urg"}, {l:"Un heredero oculta bienes de la masa", n:"_urg"}] },

            // LITIGACIÓN
            lit_rep: { q: "¿En qué calidad jurídica intervendrá en el litigio ante los tribunales?", o: [{l:"Demandante / Querellante", n:"_docs"}, {l:"Demandado / Imputado (Defensa)", n:"_urg"}, {l:"Tercero coadyuvante/independiente", n:"_docs"}] },
            lit_patro: { q: "¿El objetivo es asumir una causa nueva desde cero o revocar el patrocinio del abogado anterior?", o: [{l:"Causa totalmente nueva", n:"_docs"}, {l:"Cambiar de abogado en causa activa", n:"_urg"}] },
            lit_civil: { q: "¿De qué materia patrimonial o civil trata el juicio ordinario/sumario?", o: [{l:"Propiedad / Derechos reales", n:"_docs"}, {l:"Incumplimiento de Contratos", n:"_docs"}, {l:"Daños e Indemnización Extracontractual", n:"_docs"}] },
            lit_laboral: { q: "¿El monto económico demandado supera los 15 Ingresos Mínimos Mensuales (Aprox. $7.5M CLP)?", o: [{l:"Sí, lo supera (Procedimiento General)", n:"_docs"}, {l:"No, es menor (Procedimiento Monitorio)", n:"_docs"}] },
            lit_ejecutivo: { q: "⚠️ ATENCIÓN: ¿Ha sido notificado y requerido de pago por un Receptor Judicial en los últimos 4 a 8 días?", o: [{l:"SÍ, plazo venciendo (MUY URGENTE)", n:"_urg"}, {l:"No, aún no me notifican formalmente", n:"_docs"}, {l:"Soy yo el acreedor que demanda", n:"_docs"}] },
            lit_protec: { q: "⚠️ El plazo fatal del Recurso de Protección es de 30 días corridos. ¿Cuándo ocurrió el acto arbitrario o ilegal?", o: [{l:"Hace menos de 30 días", n:"_urg"}, {l:"Hace más de 30 días (Caducado)", n:"_urg"}] },
            lit_amparo: { q: "⚠️ ¿La libertad personal o seguridad individual se encuentra amenazada AHORA por una detención ilegal o arraigo?", o: [{l:"Sí, detención o amenaza actual", n:"_urg"}, {l:"Es un asunto consultivo/preventivo", n:"_urg"}] },
            lit_apela: { q: "¿Hace cuántos días hábiles fue notificada en el sistema judicial la sentencia que desea apelar?", o: [{l:"Plazo vigente (Ej. 5 a 10 días hábiles)", n:"_urg"}, {l:"Plazo legal ya vencido", n:"_urg"}] },
            lit_admin: { q: "¿En el procedimiento sancionatorio ya se dictó la resolución final con la multa/sanción o sigue en descargos?", o: [{l:"Ya dictaron resolución (Reclamar)", n:"_urg"}, {l:"Sigo en etapa de descargos previos", n:"_urg"}] },

            // MEDIACIÓN Y NEGOCIACIÓN
            med_negocia: { q: "¿El conflicto patrimonial que busca negociar ya se encuentra judicializado (con demanda notificada en tribunal)?", o: [{l:"Sí, ya existe un juicio abierto", n:"_urg"}, {l:"No, estamos en etapa extrajudicial", n:"_docs"}] },
            med_resolu: { q: "¿Busca una mediación facilitada (voluntaria) o derechamente someterse a un Arbitraje comercial (sentencia)?", o: [{l:"Mediación o Conciliación", n:"_docs"}, {l:"Arbitraje forzoso o acordado", n:"_urg"}] },
            med_priv: { q: "¿Ambas partes en el conflicto han manifestado disposición explícita a sentarse a buscar un acuerdo?", o: [{l:"Sí, ambas partes tienen voluntad", n:"_docs"}, {l:"No, la contraparte es hostil/ausente", n:"_docs"}] },
            med_acuerdo: { q: "¿El contrato de transacción busca prevenir un juicio futuro o poner término final a un juicio ya existente?", o: [{l:"Prevenir un juicio futuro", n:"_docs"}, {l:"Terminar un juicio actual activo", n:"_urg"}] },
            med_deuda: { q: "¿La reestructuración o repactación de pasivos involucra instituciones bancarias, Tesorería (TGR/SII) o proveedores?", o: [{l:"Bancos y Entidades financieras", n:"_urg"}, {l:"Tesorería General de la República / SII", n:"_urg"}, {l:"Proveedores particulares comerciales", n:"_docs"}] },

            // COMPLIANCE Y EMPRESAS
            emp_gerencia: { q: "¿Para qué tamaño de empresa requiere el servicio de Fiscal/Gerencia Legal externa a la medida?", o: [{l:"StartUp / Pyme", n:"_docs"}, {l:"Mediana Empresa", n:"_docs"}, {l:"Corporativo / Holding", n:"_docs"}] },
            emp_compliance: { q: "¿A qué sector industrial o comercial pertenece la matriz de su empresa?", o: [{l:"Financiero / Inversiones / Fintech", n:"_docs"}, {l:"Salud / Minería / Construcción", n:"_docs"}, {l:"Servicios / Retail / Otro", n:"_docs"}] },
            emp_delito: { q: "Sobre la Ley 20.393, ¿necesita implementar el Modelo de Prevención de Delitos desde cero o certificar uno existente?", o: [{l:"Diseñar e Implementar desde cero", n:"_docs"}, {l:"Actualizar y Certificar el actual", n:"_docs"}] },
            emp_auditoria: { q: "¿La auditoría legal es de alcance integral (360º) o enfocada en un área crítica de contingencia (ej. Laboral)?", o: [{l:"Auditoría Integral Completa", n:"_docs"}, {l:"Enfocada a un área específica", n:"_docs"}] },
            emp_riesgo: { q: "¿Qué tipo de contingencia corporativa le preocupa más identificar y mapear en este momento?", o: [{l:"Riesgo Operativo / Laboral", n:"_docs"}, {l:"Riesgo Regulatorio / Estatal / Multas", n:"_docs"}] },
            emp_datos: { q: "¿Su modelo de negocio implica el tratamiento masivo de datos personales sensibles o financieros de clientes?", o: [{l:"Sí, datos críticos (Salud/Finanzas)", n:"_docs"}, {l:"No, solo datos básicos de contacto", n:"_docs"}] },
            emp_norma: { q: "¿Qué superintendencia o entidad del Estado regula y fiscaliza principalmente su rubro comercial?", o: [{l:"CMF (Mercado Financiero)", n:"_docs"}, {l:"Superintendencias (Salud/Ambiente)", n:"_docs"}, {l:"Sernac, Dirección del Trabajo u otro", n:"_docs"}] },
            emp_investiga: { q: "¿La investigación interna corporativa requerida se origina por denuncias de acoso (Ley Karin) o fraudes financieros?", o: [{l:"Acoso Laboral / Sexual (Ley Karin)", n:"_urg"}, {l:"Fraude / Delito económico interno", n:"_urg"}] },
            emp_due: { q: "¿Este Due Diligence es para adquirir una empresa objetivo (Buy-Side) o para auditar y preparar su empresa para la venta (Sell-Side)?", o: [{l:"Compra de empresa (Buy-side)", n:"_urg"}, {l:"Venta de empresa (Sell-side)", n:"_docs"}] },
            emp_perma: { q: "¿Busca un plan corporativo de bolsa de horas mensuales (Retainer) o atención por requerimientos puntuales específicos?", o: [{l:"Retainer mensual / Bolsa de horas", n:"_docs"}, {l:"Asesoría por casos puntuales", n:"_docs"}] },
            emp_contrato: { q: "¿Cuál es el volumen mensual estimado de contratos que su departamento genera y necesita gestionar/auditar?", o: [{l:"Bajo a Medio (1 a 20 contratos)", n:"_docs"}, {l:"Alto (Más de 20 contratos mensuales)", n:"_docs"}] },
            emp_cobro: { q: "¿El portafolio de cobranza B2B que desea traspasarnos está respaldado por facturas con acuse de recibo del SII?", o: [{l:"Sí, facturas con mérito ejecutivo", n:"_urg"}, {l:"No, son cheques u otros documentos", n:"_docs"}] },
            emp_activo: { q: "¿La regularización de activos comprende propiedades industriales, flotas de vehículos o maquinaria pesada?", o: [{l:"Propiedades o Naves Industriales", n:"_docs"}, {l:"Vehículos, Flotas o Maquinaria", n:"_docs"}] },

            // DRONES Y FOTOGRAMETRÍA
            dro_predio: { q: "¿Esta inspección de predios se enmarca en un litigio por herencias o se trata de otras acciones posesorias (ej. usurpación)?", o: [{l:"Litigio por Herencias / Partición", n:"dro_predio_ext"}, {l:"Acciones Posesorias / Usurpación", n:"dro_predio_ext"}, {l:"Otro motivo / Preventivo", n:"dro_predio_ext"}] },
            dro_predio_ext: { q: "Para organizar la logística del vuelo: ¿Cuántas hectáreas aproximadas posee el predio a inspeccionar y cómo es su topografía?", o: [{l:"Menos de 10 ha (Relieve plano/urbano)", n:"_docs"}, {l:"Más de 10 ha (Rural, Boscoso o Quebradas)", n:"_docs"}] },
            dro_audio: { q: "¿La prueba audiovisual capturada por el dron será presentada en un juicio civil, ambiental o penal?", o: [{l:"Civil (Dominio, daños, servidumbres)", n:"_urg"}, {l:"Ambiental, Penal o Municipal", n:"_urg"}] },
            dro_deslinde: { q: "¿Existe superposición de límites ya constatada por topografía tradicional o se basa en escrituras y cercos contrapuestos?", o: [{l:"Sí, topógrafo ya advirtió superposición de planos", n:"_docs"}, {l:"Problema de cerco físico movido recientemente", n:"_urg"}] },
            dro_conflicto: { q: "¿El conflicto territorial deriva de un cierre arbitrario de caminos/servidumbres o derechamente una usurpación de terreno?", o: [{l:"Cierre ilegal de caminos o paso de servidumbres", n:"_urg"}, {l:"Usurpación física de superficie de terreno", n:"_urg"}] },
            dro_ocupa: { q: "¿La ocupación irregular que debemos documentar corresponde a loteos brujos masivos, campamentos o un ocupante individual?", o: [{l:"Loteos irregulares masivos / Campamentos", n:"_urg"}, {l:"Ocupante individual conocido (Tercero)", n:"_urg"}] },
            dro_dano_amb: { q: "¿El impacto ecológico visible desde el aire corresponde a extracción ilegal de áridos, vertederos clandestinos o tala rasa?", o: [{l:"Extracción de áridos ilegal / Tala de bosque", n:"_urg"}, {l:"Vertimiento de químicos / Contaminación de cauces", n:"_urg"}] },
            dro_peritaje: { q: "¿Requerirá que el peritaje aéreo incluya planimetría firmada por un Ingeniero Geomensor para lograr máxima validez en sala?", o: [{l:"Sí, requiero firma de Ingeniero Geomensor", n:"_urg"}, {l:"Solo necesito el registro pericial audiovisual certificado", n:"_urg"}] },

            fot_orto: { q: "¿Qué nivel de resolución en tierra (GSD) exige su proyecto técnico para el ortomosaico final?", o: [{l:"Alta precisión centimétrica (1 a 3 cm/pixel)", n:"_docs"}, {l:"Precisión submétrica estándar (Sobre 5 cm/pixel)", n:"_docs"}] },
            fot_3d: { q: "¿El modelado tridimensional corresponde a un levantamiento de la superficie de terreno (MDT/MDS) o a una estructura/edificio?", o: [{l:"Terreno puro / Relieve / Topografía (MDT)", n:"_docs"}, {l:"Estructura / Arquitectura / Industria", n:"_docs"}] },
            fot_area: { q: "¿El cálculo de cabida (superficie) se utilizará legalmente para corregir un registro erróneo en el Conservador de Bienes Raíces?", o: [{l:"Sí, es para rectificación de cabida en el CBR", n:"_docs"}, {l:"No, es solo para uso interno de arquitectura/agrícola", n:"_docs"}] },
            fot_obra: { q: "¿La nube de puntos aerofotogramétrica generada deberá importarse a un software BIM o CAD para contrastarla con el diseño original?", o: [{l:"Sí, requiere integración con BIM / CAD", n:"_docs"}, {l:"No, solo requerimos visualización general", n:"_docs"}] },
            fot_info: { q: "¿Los informes y entregables topográficos deberán ser ingresados y visados por la Dirección de Obras Municipales (DOM)?", o: [{l:"Sí, requiere ingreso formal a la DOM", n:"_urg"}, {l:"Uso netamente privado y corporativo", n:"_docs"}] },
            fot_proceso: { q: "¿Necesita que nuestro equipo jurídico cruce los datos topográficos puros con la estrategia de litigación en un documento único legal-técnico?", o: [{l:"Sí, necesito informe legal-técnico integrado", n:"_urg"}, {l:"Solo necesito los datos topográficos puros", n:"_docs"}] },

            // NODO COMODÍN
            default: { q: "Para asignar este requerimiento especializado al profesional correcto: ¿Cuenta con documentación base que debamos auditar?", o: [{l:"Sí, poseo antecedentes", n:"_urg"}, {l:"No, es una consulta general", n:"_urg"}] }
        };

        const sharedNodes = {
            '_docs': { q: "Para que nuestro análisis sea quirúrgico: ¿Cuenta actualmente con documentación de respaldo (contratos, escrituras, correos) relacionada a este caso?", o: [{l: "Sí, dispongo de antecedentes", n: "_urg"}, {l: "No, necesito asesoría inicial", n: "_urg"}] },
            '_urg': { q: "Para establecer la prioridad de la mesa central: ¿Existe actualmente algún plazo legal corriendo, audiencia programada o situación de emergencia inminente asociada a este caso?", o: [{l: "SÍ, es un tema de URGENCIA", n: "end"}, {l: "No, es un trámite regular", n: "end"}] }
        };
        Object.assign(flows, sharedNodes);

        // =========================================================================================
        // 4. LÓGICA DEL MOTOR IA (UI y Chat)
        // =========================================================================================
        const aiModal = document.getElementById('ai-modal');
        const aiChatLog = document.getElementById('ai-chat-log');
        const aiInputForm = document.getElementById('ai-input-form');
        const aiInput = document.getElementById('ai-input');
        const aiSendBtn = document.getElementById('ai-send-btn');
        
        let currentServiceTitle = "";
        let currentFlowId = "";
        let answersTracker = [];
        let pendingCaseCode = null;
        let verifiedClient = null;
        const CLIENT_SESSION_MS = 30 * 60 * 1000;

        function escapeHtml(value) {
            return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
        }

        function clientSessionValid() {
            return !!(verifiedClient && verifiedClient.code && verifiedClient.verifiedAt && (Date.now() - verifiedClient.verifiedAt < CLIENT_SESSION_MS));
        }

        function updateAssistantHeader() {
            const badge = document.getElementById('vip-badge');
            if (verifiedClient) {
                badge.classList.remove('hidden');
                document.getElementById('ai-subtitle').innerText = "Atención Prioritaria Activada";
            } else {
                badge.classList.add('hidden');
            }
        }

        // ====== ENTRADA PRINCIPAL DEL ASISTENTE UNIFICADO ======
        function openAssistant() {
            if (window.AeroLexHelp) { window.AeroLexHelp.open('consulta'); return; }
            aiModal.showModal();
            aiChatLog.innerHTML = '';
            verifiedClient = null;
            pendingCaseCode = null;
            updateAssistantHeader();
            document.getElementById('ai-subtitle').innerText = "Ayuda AeroLex";
            renderAssistantHome();
        }

        // ====== ENTRADA DIRECTA PORTAL CLIENTES (RASTREO DE CAUSA) ======
        window.openPortalTracking = function(code, pin) {
            if (window.VibeCopilot) window.VibeCopilot.close();
            aiModal.showModal();
            aiChatLog.innerHTML = '';
            pendingCaseCode = null;
            updateAssistantHeader();
            document.getElementById('ai-subtitle').innerText = "Portal Clientes · Rastreo";
            
            const cleanCode = (code || '').toUpperCase().trim().replace(/^AXL-/i, 'ALX-');
            const cleanPin = (pin || '').trim();

            if (cleanCode && cleanPin && /^\d{4}$/.test(cleanPin)) {
                addUserMessage(`Rastrear expediente ${cleanCode}`);
                injectBotMessage(`Verificando credenciales del expediente <strong>${escapeHtml(cleanCode)}</strong> contra la base segura de AeroLex...`);
                fetchCaseFromAPI(cleanCode, cleanPin, true);
            } else if (cleanCode) {
                pendingCaseCode = cleanCode;
                addUserMessage(`Rastrear expediente ${cleanCode}`);
                injectBotMessage(`Expediente <strong>${escapeHtml(cleanCode)}</strong> seleccionado. Ingrese su <strong>PIN de 4 dígitos</strong> para ver el avance en tiempo real:`);
                setTimeout(showTrackForm, 600);
            } else {
                startTracking();
            }
        };

        // Escucha cambios de URL (#portal, #rastreo, #expediente) y parámetros ?code=...&pin=...
        function handleUrlTrackingHash() {
            const hash = (window.location.hash || '').toLowerCase();
            const urlObj = new URL(window.location.href);
            let code = urlObj.searchParams.get('code') || urlObj.searchParams.get('expediente') || '';
            let pin = urlObj.searchParams.get('pin') || '';

            if (hash.startsWith('#portal') || hash.startsWith('#rastreo') || hash.startsWith('#expediente') || hash.startsWith('#casos')) {
                if (!code) {
                    const matchCode = (window.location.hash || '').match(/A[LX]X?-\d{4}-\d+/i);
                    if (matchCode) code = matchCode[0];
                }
                setTimeout(() => {
                    if (typeof window.abrirModalMiCausa === 'function') {
                        window.abrirModalMiCausa(code, pin);
                    } else if (typeof window.openPortalTracking === 'function') {
                        window.openPortalTracking(code, pin);
                    }
                }, 350);
            }
        }

        window.addEventListener('hashchange', handleUrlTrackingHash);
        window.addEventListener('DOMContentLoaded', handleUrlTrackingHash);

        function goAssistantHome() {
            aiChatLog.innerHTML = '';
            renderAssistantHome();
        }

        function renderAssistantHome() {
            updateAssistantHeader();
            injectBotMessage(`Bienvenido a la <strong>Mesa Central AeroLex</strong>. Soy su asistente jurídico-técnico de Puerto Montt. Desde aquí puede <strong>rastrear su caso en vivo</strong>, iniciar una <strong>consulta nueva</strong> o <strong>hablar directamente con un abogado</strong>.`);
            setTimeout(() => {
                let cards = '';
                if (verifiedClient) {
                    cards += `
                        <button class="quick-action-card qa-vip" onclick="refreshVerifiedCase()">
                            <div class="qa-icon qa-track"><i class="fas fa-satellite-dish"></i></div>
                            <div class="qa-body">
                                <span class="qa-title">Mi expediente ${escapeHtml(verifiedClient.code)}</span>
                                <span class="qa-desc">Ver estado actualizado en tiempo real</span>
                            </div>
                            <i class="fas fa-chevron-right qa-arrow"></i>
                        </button>`;
                }
                cards += `
                    <button class="quick-action-card" onclick="startTracking()">
                        <div class="qa-icon qa-track"><i class="fas fa-magnifying-glass-location"></i></div>
                        <div class="qa-body">
                            <span class="qa-title">Rastrear mi caso</span>
                            <span class="qa-desc">Estado en vivo con su código ALX y PIN</span>
                        </div>
                        <i class="fas fa-chevron-right qa-arrow"></i>
                    </button>
                    <button class="quick-action-card" onclick="startNewConsult()">
                        <div class="qa-icon qa-new"><i class="fas fa-scale-balanced"></i></div>
                        <div class="qa-body">
                            <span class="qa-title">Nueva consulta legal o técnica</span>
                            <span class="qa-desc">Triaje inteligente en 3 pasos</span>
                        </div>
                        <i class="fas fa-chevron-right qa-arrow"></i>
                    </button>
                    <button class="quick-action-card" onclick="contactDirect()">
                        <div class="qa-icon qa-wa"><i class="fab fa-whatsapp"></i></div>
                        <div class="qa-body">
                            <span class="qa-title">Contactar a un abogado</span>
                            <span class="qa-desc">Conexión directa con el estudio</span>
                        </div>
                        <i class="fas fa-chevron-right qa-arrow"></i>
                    </button>`;
                aiChatLog.insertAdjacentHTML('beforeend', `<div class="quick-action-grid fade-in">${cards}</div>`);
                scrollToBottom();
            }, 550);
        }

        // ====== MÓDULO 1: RASTREO DE CASO ======
        function startTracking() {
            document.getElementById('ai-subtitle').innerText = "Rastreo Judicial Seguro";
            injectBotMessage(`Active el <strong>Rastreo Judicial en Vivo</strong>. Ingrese las credenciales que AeroLex le entregó al abrir su expediente. También puede escribirlas en la barra inferior.`);
            setTimeout(showTrackForm, 650);
        }

        function showTrackForm() {
            aiChatLog.insertAdjacentHTML('beforeend', `
                <div class="ai-chat-bubble-bot fade-in">
                    <div class="track-form">
                        <input type="text" id="track-code" placeholder="Código de expediente (ALX-2026-01)" autocomplete="off" maxlength="12">
                        <input type="password" id="track-pin" placeholder="PIN de 4 dígitos" inputmode="numeric" maxlength="4" autocomplete="off">
                        <button type="button" class="track-btn" onclick="submitTrackForm()"><i class="fas fa-satellite-dish"></i> Consultar estado de mi causa</button>
                    </div>
                </div>`);
            scrollToBottom();
            document.getElementById('track-code')?.focus();
        }

        function submitTrackForm() {
            const code = (document.getElementById('track-code')?.value || '').toUpperCase().trim();
            const pin = (document.getElementById('track-pin')?.value || '').trim();
            if (!code || !pin) { injectBotMessage("⚠️ Complete ambos campos: su <strong>código ALX</strong> y su <strong>PIN de 4 dígitos</strong>."); return; }
            if (!/^ALX-\d{4}-\d{2,}$/.test(code)) { injectBotMessage("⚠️ El código debe tener el formato <strong>ALX-AAAA-NN</strong> (ej: ALX-2026-03, admite más de dos dígitos finales)."); return; }
            if (!/^\d{4}$/.test(pin)) { injectBotMessage("⚠️ El PIN son <strong>4 dígitos</strong>. Revise la credencial entregada por el estudio."); return; }
            document.querySelectorAll('.track-form').forEach(el => { el.innerHTML = `<div class="text-[12px] text-gray-400 italic">Credenciales enviadas · ${escapeHtml(code)} · ••••</div>`; });
            const pinInput = document.getElementById('track-pin');
            if (pinInput) pinInput.value = '';
            addUserMessage(`Rastrear expediente ${code}`);
            injectBotMessage(`Verificando credenciales del expediente <strong>${escapeHtml(code)}</strong> contra la base segura de AeroLex...`);
            fetchCaseFromAPI(code, pin, true);
        }

        function refreshVerifiedCase() {
            if (!clientSessionValid()) {
                verifiedClient = null;
                updateAssistantHeader();
                injectBotMessage("🔒 Su sesión de cliente expiró (30 min). Ingrese nuevamente su <strong>código ALX</strong> y <strong>PIN</strong>.");
                setTimeout(showTrackForm, 700);
                return;
            }
            addUserMessage(`Actualizar estado de ${verifiedClient.code}`);
            injectBotMessage("Consultando el estado más reciente de su expediente...");
            fetchCaseFromAPI(verifiedClient.code, verifiedClient.pin, true);
        }

        function verifyNow(code) {
            const clean = String(code || '').toUpperCase().trim();
            if (!/^ALX-\d{4}-\d{2,}$/.test(clean)) { injectBotMessage("⚠️ Código inválido. Ingrese su <strong>código ALX</strong> y <strong>PIN</strong> en el formulario de rastreo."); setTimeout(showTrackForm, 700); return; }
            addUserMessage(`Verificar ${clean} ahora`);
            injectBotMessage("Por seguridad ingrese su <strong>PIN de 4 dígitos</strong> para activar el modo prioritario.");
            pendingCaseCode = clean;
        }

        function renderPriorityBar() {
            const waText = encodeURIComponent(`*CONSULTA PRIORITARIA — Expediente ${verifiedClient.code}*\nMateria: ${verifiedClient.materia || '-'}\n\nSolicito contacto con el abogado a cargo de mi causa. (Canal prioritario del Asistente AeroLex)`);
            return `
                <div class="priority-bar">
                    <div class="priority-label"><i class="fas fa-bolt"></i> Atención prioritaria activada</div>
                    <div class="priority-actions">
                        <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${waText}" target="_blank" class="p-btn p-btn-wa"><i class="fab fa-whatsapp"></i> Mi abogado</a>
                        <button class="p-btn p-btn-dark" onclick="refreshVerifiedCase()"><i class="fas fa-rotate"></i> Actualizar</button>
                    </div>
                </div>`;
        }

        // ====== MÓDULO 2: NUEVA CONSULTA (SELECTOR EN CHAT) ======
        function startNewConsult() {
            document.getElementById('ai-subtitle').innerText = "Nuevo Triaje";
            addUserMessage("Necesito una consulta nueva");
            injectBotMessage("Con gusto. Seleccione el <strong>área</strong> de su requerimiento y el sistema asignará el especialista correcto:");
            setTimeout(() => {
                const cats = [...db.legal, ...db.tech];
                let chips = '<div class="chat-chip-grid fade-in">';
                cats.forEach(cat => { chips += `<button class="chat-chip" onclick="pickCategory('${cat.id}')"><i class="fas ${cat.icon} mr-1.5 text-[10px]"></i>${cat.title}</button>`; });
                chips += '</div>';
                aiChatLog.insertAdjacentHTML('beforeend', chips);
                scrollToBottom();
            }, 550);
        }

        function pickCategory(catId) {
            const cat = [...db.legal, ...db.tech].find(c => c.id === catId);
            if (!cat) return;
            document.querySelectorAll('.chat-chip-grid').forEach(el => el.remove());
            addUserMessage(cat.title);
            injectBotMessage(`¿Qué situación específica de <strong>${cat.title}</strong> le corresponde?`);
            setTimeout(() => {
                let list = '<div class="quick-replies fade-in">';
                cat.items.forEach(item => { list += `<button class="quick-reply-btn" onclick="pickService('${item.id}')">${item.title}</button>`; });
                list += '</div>';
                aiChatLog.insertAdjacentHTML('beforeend', list);
                scrollToBottom();
            }, 550);
        }

        function pickService(serviceId) {
            const item = [...db.legal, ...db.tech].flatMap(c => c.items).find(i => i.id === serviceId);
            const title = item ? item.title : 'Consulta General';
            document.querySelectorAll('.quick-replies, .chat-chip-grid').forEach(el => el.remove());
            document.getElementById('ai-subtitle').innerText = "Cuéntenos qué necesita";
            currentServiceTitle = title;
            currentFlowId = flows[serviceId] ? serviceId : 'default';
            answersTracker = [];
            addUserMessage(title);
            setTimeout(() => askNode(currentFlowId), 400);
        }

        // ====== MÓDULO 3: CONTACTO DIRECTO ======
        function contactDirect() {
            addUserMessage("Quiero contactar a un abogado");
            const waText = encodeURIComponent("Hola AeroLex, deseo hablar directamente con un abogado de mi situación. (Contacto iniciado desde el Asistente Web)");
            logWhatsAppContact('contacto_asistente', 'Hola AeroLex, deseo hablar directamente con un abogado de mi situación. (Contacto iniciado desde el Asistente Web)', null);
            injectBotMessage(`Por supuesto. Nuestro equipo legal está disponible para atenderle de forma <strong>directa e inmediata</strong>.<br><a href="https://wa.me/${WHATSAPP_NUMBER}?text=${waText}" target="_blank" class="btn-wa-final"><i class="fab fa-whatsapp"></i> Hablar ahora con un abogado</a><span class="block text-[11px] text-gray-400 mt-3 leading-relaxed"><i class="fas fa-clock mr-1"></i>Lun a Vie · 9:00 a 18:00 &nbsp;·&nbsp; <i class="fas fa-location-dot mr-1"></i>Benavente 405, Of. 305, Puerto Montt</span>`);
        }

        // ====== ENTRADA DESDE TARJETAS DE SERVICIOS (TRIAJE DIRECTO) ======
        function openAIChat(serviceId, serviceTitle) {
            if (window.AeroLexHelp) { window.AeroLexHelp.service(serviceTitle); return; }
            aiModal.showModal();
            aiChatLog.innerHTML = '';
            pendingCaseCode = null;
            updateAssistantHeader();

            document.getElementById('ai-subtitle').innerText = "Cuéntenos qué necesita";
            aiChatLog.innerHTML = `<div class="text-center my-3"><span class="bg-gray-100 text-gray-500 text-[10px] py-1.5 px-3 rounded-md font-bold uppercase tracking-wider shadow-sm">Protocolo IA: ${serviceTitle}</span></div>`;
            
            currentServiceTitle = serviceTitle;
            currentFlowId = flows[serviceId] ? serviceId : 'default';
            answersTracker = [];
            if (typeof AeroLexTelemetry !== 'undefined') {
                AeroLexTelemetry.track('triage_start', `Triaje IA: ${serviceTitle} (ID: ${serviceId})`);
            }
            setTimeout(() => askNode(currentFlowId), 400); 
        }

        function closeAIChat() { aiModal.close(); }

        function askNode(nodeId) {
            if (nodeId === 'end') { finalizeTriage(); return; }
            const node = flows[nodeId];
            if (!node) return;

            const typingId = 'typing-' + Date.now();
            aiChatLog.insertAdjacentHTML('beforeend', `<div id="${typingId}" class="ai-chat-bubble-bot typing-indicator"><span></span><span></span><span></span></div>`);
            scrollToBottom();

            setTimeout(() => {
                document.getElementById(typingId)?.remove();
                let html = `<div class="ai-chat-bubble-bot fade-in">${node.q}`;
                if (node.o && node.o.length > 0) {
                    html += `<div class="quick-replies">`;
                    node.o.forEach(opt => { html += `<button class="quick-reply-btn" onclick="handleReply('${opt.n}', '${opt.l}')">${opt.l}</button>`; });
                    html += `</div>`;
                }
                html += `</div>`;
                aiChatLog.insertAdjacentHTML('beforeend', html);
                scrollToBottom();
            }, 750);
        }

        window.handleReply = function(nextNodeId, userLabel) {
            document.querySelectorAll('.quick-replies').forEach(el => el.remove());
            answersTracker.push(userLabel);
            addUserMessage(userLabel);
            askNode(nextNodeId);
        };

        function addUserMessage(text) {
            aiChatLog.insertAdjacentHTML('beforeend', `<div class="ai-chat-bubble-user fade-in">${escapeHtml(text)}</div>`);
            scrollToBottom();
        }

        function injectBotMessage(htmlContent) {
            const typingId = 'typing-' + Date.now();
            aiChatLog.insertAdjacentHTML('beforeend', `<div id="${typingId}" class="ai-chat-bubble-bot typing-indicator"><span></span><span></span><span></span></div>`);
            scrollToBottom();
            setTimeout(() => {
                document.getElementById(typingId)?.remove();
                aiChatLog.insertAdjacentHTML('beforeend', `<div class="ai-chat-bubble-bot fade-in">${htmlContent}</div>`);
                scrollToBottom();
            }, 800);
        }

        async function finalizeTriage() {
            let newCase = null;
            try {
                const regResp = await fetch('/api/cases', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ materia: currentServiceTitle, triage: answersTracker })
                });
                const regData = await regResp.json();
                if (regData.ok) newCase = regData;
            } catch (err) { console.warn('Registro en línea no disponible.', err); }

            let waReport = `*EXPEDIENTE TÉCNICO AEROLEX*\n`;
            waReport += `*Materia:* ${currentServiceTitle}\n\n`;
            waReport += `*Respuestas del Cliente:*\n`;
            answersTracker.forEach(ans => { waReport += `> ${ans}\n`; });
            if (newCase) { waReport += `\n*Código de seguimiento:* ${newCase.code}\n*PIN de consulta:* ${newCase.pin}\n`; }

            let waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waReport)}`;
            logWhatsAppContact('reporte_expediente', waReport, newCase?.code || null);
            
            const typingId = 'typing-' + Date.now();
            aiChatLog.insertAdjacentHTML('beforeend', `<div id="${typingId}" class="ai-chat-bubble-bot typing-indicator"><span></span><span></span><span></span></div>`);
            
            setTimeout(() => {
                document.getElementById(typingId)?.remove();
                let finalMsg = `<div class="ai-chat-bubble-bot fade-in border-l-4 border-green-500">
                    ✅ <strong>Reporte Estructural Completado.</strong><br><br>
                    He consolidado sus requerimientos. El departamento jurídico o de ingeniería evaluará su situación con los parámetros exactos que nos proporcionó.<br>
                    ${newCase ? `
                    <div class="mt-4 p-4 bg-mac-dark text-white rounded-xl text-center shadow-lg">
                        <div class="text-[10px] uppercase tracking-widest text-gray-400 mb-1">Su código de seguimiento AeroLex</div>
                        <div class="font-mono font-extrabold text-xl tracking-wider">${newCase.code}</div>
                        <div class="text-[10px] text-gray-400 mt-2">PIN de seguridad: <span class="font-mono font-bold text-green-400 text-xs">${newCase.pin}</span></div>
                    </div>
                    <button type="button" class="track-btn track-btn-light mt-2" onclick="verifyNow('${newCase.code}')"><i class="fas fa-satellite-dish"></i> Ver el estado de mi caso ahora</button>
                    <p class="text-[11px] text-gray-500 mt-3 leading-relaxed">Guarde este código y PIN: con ellos podrá <strong>rastrear el avance de su caso en tiempo real</strong> desde el Asistente AeroLex de nuestro sitio. Por seguridad, el PIN no queda guardado en este botón.</p>` : ''}
                    <a href="${waUrl}" target="_blank" class="btn-wa-final"><i class="fab fa-whatsapp text-lg"></i> Enviar Expediente a Especialista</a>
                </div>`;
                aiChatLog.insertAdjacentHTML('beforeend', finalMsg);
                scrollToBottom();
            }, 900);
        }

        aiInput.addEventListener('input', () => { aiSendBtn.disabled = aiInput.value.trim() === ''; });
        
        aiInputForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = aiInput.value.trim();
            if (!text) return;
            aiInput.value = '';
            aiSendBtn.disabled = true;
            addUserMessage(text);

            if (pendingCaseCode) {
                const pinIntent = text.trim();
                const codeToCheck = pendingCaseCode;
                pendingCaseCode = null;
                if (!/^\d{4}$/.test(pinIntent)) {
                    injectBotMessage("⚠️ El PIN son <strong>4 dígitos</strong>. Inténtelo nuevamente o vuelva al formulario de rastreo.");
                    setTimeout(showTrackForm, 700);
                    return;
                }
                injectBotMessage(`Verificando credenciales del expediente <strong>${escapeHtml(codeToCheck)}</strong>...`);
                if (typeof AeroLexTelemetry !== 'undefined') {
                    AeroLexTelemetry.track('case_check', `Consulta expediente ${codeToCheck}`);
                }
                fetchCaseFromAPI(codeToCheck, pinIntent, true);
                return;
            }

            if (text.toUpperCase().startsWith("ALX-")) {
                const candidate = text.toUpperCase().trim();
                if (!/^ALX-\d{4}-\d{2,}$/.test(candidate)) {
                    injectBotMessage("⚠️ El código debe tener el formato <strong>ALX-AAAA-NN</strong> (ej: ALX-2026-03).");
                    return;
                }
                pendingCaseCode = candidate;
                injectBotMessage("Código recibido. Por seguridad, escriba ahora su <strong>PIN de 4 dígitos</strong> para activar el rastreo de su causa.");
                return;
            }

            if(document.querySelector('.quick-replies')) {
                answersTracker.push("Nota del cliente: " + text);
                injectBotMessage("He registrado su apunte. Por favor, seleccione una de las opciones de los botones para continuar con el perfilamiento automatizado.");
            } else if (clientSessionValid()) {
                const waText = encodeURIComponent(`*CONSULTA PRIORITARIA — Expediente ${verifiedClient.code}*\n\nPregunta del cliente:\n"${text}"\n\n(Enviada desde el Asistente AeroLex)`);
                logWhatsAppContact('consulta_expediente', `Consulta prioritaria expediente ${verifiedClient.code}: ${text.substring(0,200)}`, verifiedClient.code);
                injectBotMessage(`✅ Su consulta quedó registrada con <strong>prioridad alta</strong> en la fila del expediente ${escapeHtml(verifiedClient.code)}. El abogado a cargo la revisará con preferencia.<br><a href="https://wa.me/${WHATSAPP_NUMBER}?text=${waText}" target="_blank" class="btn-wa-final"><i class="fab fa-whatsapp"></i> Acelerar respuesta por WhatsApp</a>`);
            } else {
                let waText = encodeURIComponent(`Consulta libre: ${text.substring(0,50)}...`);
                logWhatsAppContact('consulta_libre', `Consulta libre: ${text.substring(0, 200)}`, null);
                injectBotMessage(`He registrado su comentario en bitácora. Puede derivar sus inquietudes directamente al especialista:<br><a href="https://wa.me/${WHATSAPP_NUMBER}?text=${waText}" class="btn-wa-final"><i class="fab fa-whatsapp"></i> Hablar con especialista</a>`);
            }
        });

        function scrollToBottom() { setTimeout(() => { aiChatLog.scrollTop = aiChatLog.scrollHeight; }, 50); }

        function renderCaseCard(caseData, code) {
            const safeCode = escapeHtml(code);
            const materia = escapeHtml(caseData.materia || 'Sin materia');
            const tribunal = escapeHtml(caseData.tribunal || '-');
            const rit = escapeHtml(caseData.rit || '-');
            let html = `<strong>Expediente: ${safeCode}</strong><br>
                <span class="text-[11px] text-mac-dark/60 uppercase tracking-wide">Materia: ${materia}</span><br>
                <span class="text-[11px] text-mac-dark/60">Tribunal/Oficina: ${tribunal} | RIT: ${rit}</span>`;

            if (caseData.detalle) {
                html += `<div class="mt-2 text-[12px] p-2 bg-blue-50 border border-blue-100 rounded-lg text-blue-800">
                    <i class="fas fa-info-circle"></i> <strong>Apunte:</strong> ${escapeHtml(caseData.detalle)}
                </div>`;
            }

            const steps = caseData.steps || [];
            const currentIndex = steps.findIndex(s => !s.done);
            const currentStep = steps[currentIndex];

            html += `<div class="timeline-container mt-4">`;
            if (steps.length > 0) {
                steps.forEach((step, index) => {
                    const isActive = step.done;
                    const isCurrent = index === currentIndex;
                    const label = isActive ? 'Cumplido' : isCurrent ? 'Actual · En curso' : 'Pendiente';
                    const date = /^(en curso|en trámite actual|pendiente)$/i.test((step.date || '').trim()) ? '' : step.date;
                    html += `
                        <div class="timeline-step ${isActive ? 'active' : isCurrent ? 'current' : ''}">
                            <div class="step-title text-[13px] ${isActive ? 'text-mac-dark' : 'text-mac-dark/40'}">${escapeHtml(step.title)}</div>
                            <div class="text-[10px] font-medium" style="color: ${isActive ? '#15803d' : isCurrent ? '#c2410c' : '#64748b'}">${label}${date ? ` · ${escapeHtml(date)}` : ''}</div>
                        </div>`;
                });
            } else {
                html += `<div class="text-[12px] text-mac-dark/50 mt-2 italic">Aún no hay hitos registrados en la línea de tiempo.</div>`;
            }
            html += `</div>`;

            if (currentStep) {
                html += `<div class="mt-3 p-2.5 rounded-lg text-[12px] flex items-start gap-2" style="background:#fff7ed;border:1px solid #fed7aa;color:#9a3412">
                    <i class="fas fa-clock mt-0.5"></i><span><strong>Hito actual · En curso:</strong> ${escapeHtml(currentStep.title)}</span>
                </div>`;
            }
            const registeredNext = AeroLexProcedures.nextRegistered(caseData);
            const suggestedNext = registeredNext ? null : AeroLexProcedures.nextSuggestion(caseData);
            const next = registeredNext || suggestedNext;
            if (next) {
                html += `<div class="mt-2 p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-800 text-[12px]">
                    <strong>${registeredNext ? 'Próximo hito previsto:' : 'Próximo paso sugerido (por confirmar):'}</strong> ${escapeHtml(next.title)}${next.conditional ? ' (si corresponde)' : ''}
                </div>`;
            }
            return html;
        }

        async function fetchCaseFromAPI(code, pin, setVerified = false) {
            // El PIN viaja en el cuerpo POST (no en la URL) y nunca se
            // muestra desde un respaldo local: ante cualquier fallo solo se
            // informa el error, sin datos privados.
            try {
                const resp = await fetch(`/api/cases`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code, pin })
                });
                const data = await resp.json();
                if (data.ok) {
                    if (setVerified) {
                        verifiedClient = { ...data.case, pin: pin, verifiedAt: Date.now() };
                        updateAssistantHeader();
                        document.getElementById('ai-subtitle').innerText = "Atención Prioritaria Activada";
                    }
                    let html = renderCaseCard(data.case, code);
                    if (setVerified) html += renderPriorityBar();
                    injectBotMessage(html);
                } else if (data.error === 'bad_pin') {
                    injectBotMessage("🔒 <strong>PIN incorrecto</strong> para este expediente. Inténtelo nuevamente con sus credenciales:");
                    setTimeout(showTrackForm, 700);
                } else if (data.error === 'rate_limited') {
                    injectBotMessage("⏳ Demasiados intentos para este expediente. Espere unos minutos antes de reintentar.");
                } else {
                    injectBotMessage("❌ No he encontrado registros en la base de datos para el código proporcionado. Compruebe si está bien escrito (Ej: ALX-2026-03) o inicie una consulta nueva desde el menú principal.");
                }
            } catch (err) {
                injectBotMessage("⚠️ No fue posible conectar con la base segura de AeroLex. Revise su conexión e inténtelo nuevamente. Por seguridad no mostramos datos de respaldo sin verificar su PIN.");
            }
        }

        // =========================================================================================
        // 5. GENERADOR DINÁMICO DE LA INTERFAZ DE USUARIO (DOM) Y CONTROL MÓVIL
        // =========================================================================================
        const navLegal = document.getElementById('sidebar-nav-legal');
        const navTech = document.getElementById('sidebar-nav-tech');
        const servicesGrid = document.getElementById('services-grid');
        const contentHeader = document.getElementById('content-header');
        
        // Elementos estructurales para Drill-Down en móvil
        const coreSidebar = document.getElementById('core-sidebar');
        const coreContent = document.getElementById('core-content');
        
        let activeBtn = null;
        const initialServicesGridHTML = servicesGrid ? servicesGrid.innerHTML : '';

        function openServiceMenu() {
            coreSidebar.classList.remove('hidden');
            coreSidebar.classList.add('block');
            coreContent.classList.add('hidden');
            coreContent.classList.remove('block');
            document.getElementById('servicios').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        function renderWelcomeView() {
            if(activeBtn) activeBtn.classList.remove('active');
            activeBtn = null;
            contentHeader.classList.add('hidden');
            
            if (servicesGrid && initialServicesGridHTML) {
                servicesGrid.innerHTML = initialServicesGridHTML;
            }

            // Resetear estados móviles: Mostrar Sidebar, Ocultar Content (El md:block mantendrá visible el content en escritorio)
            coreSidebar.classList.add('block');
            coreSidebar.classList.remove('hidden');
            
            coreContent.classList.add('hidden');
            coreContent.classList.remove('block');
        }

        function showFeaturedServices() {
            renderWelcomeView();
            const featBtn = document.getElementById('btn-featured-services');
            if (featBtn) {
                featBtn.classList.add('active');
                activeBtn = featBtn;
            }
            if (window.innerWidth < 768) {
                contentHeader.classList.remove('hidden');
                document.getElementById('content-title').innerText = "Servicios Destacados";
                document.getElementById('content-desc').innerText = "Principales áreas jurídicas en Puerto Montt y Región de Los Lagos.";
                document.getElementById('content-icon').className = "fas fa-star text-2xl text-mac-dark";
                coreSidebar.classList.remove('block');
                coreSidebar.classList.add('hidden');
                coreContent.classList.remove('hidden');
                coreContent.classList.add('block');
                coreContent.scrollTop = 0;
            }
        }

        // Lógica Inversa del Drill-Down (Volver atrás en el móvil)
        window.backToMenu = function() {
            if(activeBtn) activeBtn.classList.remove('active');
            activeBtn = null;
            
            // Ocultar Contenido en Móvil, Mostrar Menú
            coreSidebar.classList.remove('hidden');
            coreSidebar.classList.add('block');
            
            coreContent.classList.remove('block');
            coreContent.classList.add('hidden');
        };

        function renderContent(dataObj, btn) {
            if(activeBtn) activeBtn.classList.remove('active');
            btn.classList.add('active');
            activeBtn = btn;

            contentHeader.classList.remove('hidden');
            document.getElementById('content-title').innerText = dataObj.title;
            document.getElementById('content-desc').innerText = dataObj.desc;
            document.getElementById('content-icon').className = `fas ${dataObj.icon} text-2xl text-mac-dark`;
            
            if (typeof AeroLexTelemetry !== 'undefined') {
                AeroLexTelemetry.track('service_view', `Categoría: ${dataObj.title}`);
            }
            
            servicesGrid.innerHTML = '';
            dataObj.items.forEach((item, index) => {
                const card = document.createElement('div');
                card.className = 'service-widget fade-in p-5 flex flex-col justify-between';
                card.style.animationDelay = `${index * 0.03}s`;
                card.onclick = () => openAIChat(item.id, item.title);
                
                card.innerHTML = `
                    <div>
                        <h4 class="text-[14.5px] font-bold text-mac-dark mb-1.5 leading-snug">${item.title}</h4>
                        <p class="text-[12.5px] text-gray-500 leading-relaxed">${item.desc}</p>
                    </div>
                    <span class="text-[10px] font-bold text-mac-accent mt-4 uppercase tracking-widest flex items-center gap-1.5 border-t border-gray-100 pt-3"><i class="fas fa-arrow-right"></i> Ver cómo podemos ayudarle</span>`;
                servicesGrid.appendChild(card);
            });

            // Lógica Drill-Down Móvil: Al hacer clic, ocultar menú y mostrar contenido
            coreSidebar.classList.remove('block');
            coreSidebar.classList.add('hidden'); // En escritorio, el prefijo md:block de Tailwind sobreescribe esto automáticamente.
            
            coreContent.classList.remove('hidden');
            coreContent.classList.add('block');
            
            // Forzar desplazamiento superior dentro del contenido y ventana
            coreContent.scrollTop = 0;
            
            const coreSystemTop = document.getElementById('servicios').offsetTop;
            if(window.innerWidth < 768) {
                // Si es móvil, centramos suavemente la pantalla en la ventana del Core OS
                window.scrollTo({ top: coreSystemTop - 60, behavior: 'smooth' });
            }
        }

        function buildMenu(dbArray, container) {
            dbArray.forEach((cat) => {
                const btn = document.createElement('button');
                btn.className = 'sidebar-item w-full text-left px-3 py-2.5 rounded-xl text-[13.5px] font-medium text-gray-600 flex items-center gap-3 mb-1 hover:bg-gray-50';
                btn.innerHTML = `<div class="w-6 text-center text-gray-400"><i class="fas ${cat.icon} text-[14px]"></i></div> <span>${cat.title}</span>`;
                btn.onclick = () => { renderContent(cat, btn); };
                container.appendChild(btn);
            });
        }

        document.addEventListener('DOMContentLoaded', () => {
            buildMenu(db.legal, navLegal);
            buildMenu(db.tech, navTech);
            renderWelcomeView();
            syncLiveCases();
        });

/* ── Block 2 ── */
const PLAZOS_LEGALES = [
            { id:'proteccion', label:'Recurso de Protección', ley:'Art. 20, Constitución Política de la República', dias:30, tipo:'corridos', desde:'Fecha del acto u omisión ilegal o arbitraria' },
            { id:'despido', label:'Demanda por despido injustificado', ley:'Art. 168, Código del Trabajo', dias:60, tipo:'habiles', desde:'Fecha de separación (último día trabajado)', nota:'Si presentó reclamo ante la Inspección del Trabajo, el plazo se amplía a 90 días hábiles.' },
            { id:'tutela', label:'Tutela de derechos fundamentales (laboral)', ley:'Art. 486, Código del Trabajo', dias:60, tipo:'habiles', desde:'Fecha de la vulneración o de su conocimiento' },
            { id:'reposicion', label:'Reposición administrativa', ley:'Art. 54, Ley 19.880', dias:5, tipo:'habiles', desde:'Fecha de notificación del acto administrativo' },
            { id:'jerarquico', label:'Recurso jerárquico administrativo', ley:'Art. 54, Ley 19.880', dias:10, tipo:'habiles', desde:'Fecha de notificación del acto administrativo' },
            { id:'prestaciones', label:'Cobro de prestaciones laborales', ley:'Art. 510, Código del Trabajo', dias:6, tipo:'meses', desde:'Fecha de término del contrato' },
            { id:'ejecutivo', label:'Oposición en juicio ejecutivo', ley:'Arts. 494 y ss., Código de Procedimiento Civil', dias:4, tipo:'habiles', desde:'Fecha del requerimiento de pago', nota:'El plazo es de 8 días hábiles si fue notificado conforme al Art. 48 del CPC.' }
        ];

        const GLOSARIO = [
            { t:'RIT', d:'Rol Único Interno del Tribunal: número con que cada tribunal identifica su causa (ej: C-1450-2026).' },
            { t:'RUC', d:'Rol Único de Causa: folio nacional que permite seguir un caso a lo largo de todo el sistema judicial chileno.' },
            { t:'Finiquito', d:'Documento que pone término a la relación laboral y liquida las obligaciones pendientes entre trabajador y empleador.' },
            { t:'Posesión efectiva', d:'Trámite (judicial o en Registro Civil) que acredita la calidad de heredero y habilita a tomar administración de los bienes del fallecido.' },
            { t:'CBR', d:'Conservador de Bienes Raíces: oficina que inscribe y mantiene el registro de la propiedad inmueble; su inscripción es la clave del dominio.' },
            { t:'Escritura pública', d:'Instrumento otorgado ante notario que da fe de actos solemnes, como la compraventa de inmuebles.' },
            { t:'Medida cautelar', d:'Resolución judicial que protege un derecho mientras se tramita el juicio: prohibiciones de celebrar, retención de fondos, etc.' },
            { t:'Juicio ejecutivo', d:'Procedimiento expedito para cobrar deudas respaldadas por título ejecutivo: pagaré, sentencia firme o factura.' },
            { t:'Alimentos', d:'Obligación legal de mantener a ciertas personas (hijos, cónyuge), fijada y modificada por los tribunales de familia.' },
            { t:'Relación directa y regular', d:'Régimen de contacto entre el progenitor no custodio y sus hijos, fijado por el tribunal o por acuerdo aprobado.' },
            { t:'Beneficio de inventario', d:'Modalidad de aceptar una herencia que limita las deudas heredadas al valor de lo efectivamente recibido.' },
            { t:'Indemnización por años de servicio', d:'Pago equivalente a 30 días de remuneración por cada año de servicio, en las causales que la ley indica (tope 330 días).' },
            { t:'Tutela laboral', d:'Acción que protege derechos fundamentales vulnerados en el contexto de la relación laboral (plazo: 60 días hábiles).' },
            { t:'Recurso de protección', d:'Acción constitucional ante actos u omisiones ilegales o arbitrarios. Plazo fatal: 30 días corridos.' },
            { t:'Apelación', d:'Recurso para que la Corte de Apelaciones revise y modifique o deje sin efecto una sentencia de primera instancia.' },
            { t:'Prescripción adquisitiva', d:'Modo de adquirir el dominio por posesión prolongada y en las condiciones que la ley señala (ordinaria o extraordinaria).' },
            { t:'Servidumbre', d:'Gravamen impuesto sobre un predio en beneficio de otro: tránsito, acueducto, línea eléctrica, vistas, etc.' },
            { t:'Deslinde', d:'Operación técnico-jurídica que determina los límites exactos de un predio; base de nuestros levantamientos con dron.' },
            { t:'Ortomosaico', d:'Mapa 2D de ultra alta resolución generado desde imágenes aéreas georreferenciadas, utilizable como apoyo técnico en juicio.' },
            { t:'Evidencia georreferenciada', d:'Registro audiovisual con coordenadas y sello de tiempo: la prueba aérea que ancla los hechos al territorio real.' }
        ];

        function switchTool(tool, btn) {
            ['plazos','indicadores','glosario'].forEach(t => document.getElementById('tool-' + t).classList.toggle('hidden', t !== tool));
            document.querySelectorAll('.tool-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            if (tool === 'indicadores') loadIndicadores();
        }

        const plazoSel = document.getElementById('plazo-select');
        PLAZOS_LEGALES.forEach(p => {
            const o = document.createElement('option');
            o.value = p.id; o.textContent = p.label;
            plazoSel.appendChild(o);
        });
        document.getElementById('plazo-fecha').value = new Date().toISOString().slice(0, 10);

        function onPlazoChange() {
            const p = PLAZOS_LEGALES.find(x => x.id === plazoSel.value);
            document.getElementById('plazo-desde-label').innerText = p.desde;
            document.getElementById('plazo-ley').innerHTML = `<i class="fas fa-scale-balanced mr-1"></i> Norma: ${p.ley}`;
        }
        onPlazoChange();

        function fechaVencimiento(p, inicio) {
            const v = new Date(inicio);
            if (p.tipo === 'meses') { v.setMonth(v.getMonth() + p.dias); return v; }
            if (p.tipo === 'corridos') { v.setDate(v.getDate() + p.dias); return v; }
            let added = 0;
            while (added < p.dias) {
                v.setDate(v.getDate() + 1);
                const w = v.getDay();
                if (w !== 0 && w !== 6) added++;
            }
            return v;
        }

        function diasRestantes(venc, tipo) {
            const hoy = new Date(); hoy.setHours(0,0,0,0);
            if (venc < hoy) return 0;
            if (tipo === 'habiles') {
                let count = 0; const d = new Date(hoy);
                while (d < venc) { d.setDate(d.getDate() + 1); const w = d.getDay(); if (w !== 0 && w !== 6) count++; }
                return count;
            }
            return Math.ceil((venc - hoy) / 86400000);
        }

        function calcularPlazo() {
            const p = PLAZOS_LEGALES.find(x => x.id === plazoSel.value);
            const fVal = document.getElementById('plazo-fecha').value;
            const box = document.getElementById('plazo-resultado');
            if (!fVal) { box.innerHTML = `<p class="text-[13px] text-red-500 font-semibold">Indique la fecha de inicio del plazo.</p>`; return; }

            const inicio = new Date(fVal + 'T00:00:00');
            const venc = fechaVencimiento(p, inicio);
            const rest = diasRestantes(venc, p.tipo);
            const vencStr = venc.toLocaleDateString('es-CL', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
            const unidad = p.tipo === 'meses' ? 'días corridos (aprox.)' : 'días ' + p.tipo;
            const total = Math.max(1, Math.round((venc - inicio) / 86400000));
            const pct = Math.min(100, Math.max(0, Math.round(((Date.now() - inicio) / (venc - inicio)) * 100)));

            let st, pillBg, pillTx, border, fill;
            if (rest <= 0) { st = 'VENCIDO'; pillBg='#F1F5F9'; pillTx='#475569'; border='#CBD5E1'; fill='#94A3B8'; }
            else if (rest <= 5) { st = 'CRÍTICO'; pillBg='#FEF2F2'; pillTx='#B91C1C'; border='#FCA5A5'; fill='#EF4444'; }
            else if (rest <= 15) { st = 'POR VENCER'; pillBg='#FFFBEB'; pillTx='#B45309'; border='#FCD34D'; fill='#F59E0B'; }
            else { st = 'PLAZO VIGENTE'; pillBg='#ECFDF5'; pillTx='#047857'; border='#86EFAC'; fill='#22C55E'; }

            const waMsg = rest <= 0
                ? `Hola AeroLex: consulté el plazo de "${p.label}" en su sitio y figura VENCIDO (${vencStr}). ¿Existen vías para mi caso?`
                : `Hola AeroLex: calculé el plazo de "${p.label}" en su sitio y vence el ${vencStr} (${rest} ${unidad}). Necesito asesoría.`;

            if (typeof AeroLexTelemetry !== 'undefined') {
                AeroLexTelemetry.track('calculator_use', `Calculó: "${p.label}" - Estado: ${st} (${rest} días)`);
            }

            box.innerHTML = `
                <div class="plazo-res fade-in" style="border-color:${border}">
                    <div class="flex items-center justify-between gap-3 flex-wrap">
                        <span class="plazo-pill ${rest > 0 && rest <= 5 ? 'animate-pulse' : ''}" style="background:${pillBg}; color:${pillTx}"><i class="fas ${rest<=0?'fa-circle-xmark':rest<=5?'fa-triangle-exclamation':'fa-circle-check'}"></i> ${st}</span>
                        <span class="text-[11px] text-gray-400 font-semibold">Vence: ${vencStr}</span>
                    </div>
                    <div class="flex items-end gap-3 mt-4">
                        <span class="text-5xl font-extrabold leading-none" style="color:${fill}">${rest}</span>
                        <span class="text-[12px] text-gray-500 font-semibold pb-1">${unidad} restantes</span>
                    </div>
                    <div class="plazo-track mt-4"><div class="plazo-fill" style="width:${pct}%; background:${fill}"></div></div>
                    <p class="text-[10px] text-gray-400 mt-1.5">${pct}% del plazo transcurrido</p>
                    ${p.nota ? `<div class="mt-3 text-[11.5px] p-2.5 bg-amber-50 border border-amber-100 rounded-lg text-amber-800"><i class="fas fa-lightbulb mr-1"></i> ${p.nota}</div>` : ''}
                    <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}" target="_blank" class="btn-wa-final"><i class="fab fa-whatsapp"></i> ${rest <= 0 ? '¿Aún hay vías? Consultar a un abogado' : 'Proteger mi plazo con un abogado'}</a>
                </div>`;
        }

        let IND = { uf: null, utm: null };
        async function loadIndicadores() {
            const today = new Date().toISOString().slice(0, 10);
            try {
                const cache = JSON.parse(localStorage.getItem('aerolex_ind') || 'null');
                if (cache && cache.day === today) { IND = cache; return renderInd(); }
            } catch (e) {}
            try {
                const r = await fetch('https://mindicador.cl/api');
                const d = await r.json();
                IND = { day: today, uf: d.uf.valor, utm: d.utm.valor };
                try { localStorage.setItem('aerolex_ind', JSON.stringify(IND)); } catch (e) {}
                renderInd();
            } catch (e) {
                document.getElementById('ind-updated').innerText = 'Sin conexión: no fue posible obtener los valores.';
            }
        }
        function renderInd() {
            if (IND.uf) document.getElementById('ind-uf').innerText = '$ ' + IND.uf.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            if (IND.utm) document.getElementById('ind-utm').innerText = '$ ' + Math.round(IND.utm).toLocaleString('es-CL');
            document.getElementById('ind-updated').innerText = 'Valores de referencia actualizados hoy · mindicador.cl';
            convertirMonto();
        }
        function convertirMonto() {
            const out = document.getElementById('conv-result');
            const m = parseFloat(document.getElementById('conv-monto').value);
            const t = document.getElementById('conv-tipo').value;
            if (!m || !IND.uf || !IND.utm) { out.innerText = '—'; return; }
            let r;
            if (t === 'uf-clp') r = m * IND.uf;
            else if (t === 'clp-uf') r = m / IND.uf;
            else if (t === 'utm-clp') r = m * IND.utm;
            else r = m / IND.utm;
            out.innerText = '$ ' + r.toLocaleString('es-CL', { maximumFractionDigits: t.startsWith('clp') ? 2 : 0 });
        }

        function renderGlosario() {
            const q = (document.getElementById('glos-search').value || '').toLowerCase();
            const grid = document.getElementById('glos-grid');
            const items = GLOSARIO.filter(g => !q || g.t.toLowerCase().includes(q) || g.d.toLowerCase().includes(q));
            if (items.length === 0) {
                grid.innerHTML = `<div class="col-span-full text-center text-[13px] text-gray-400 py-8"><i class="fas fa-magnifying-glass text-2xl text-gray-300 mb-3 block"></i>Sin resultados para "${q}".</div>`;
                return;
            }
            grid.innerHTML = items.map(g => `
                <div class="glos-card fade-in">
                    <div class="text-[13.5px] font-extrabold text-mac-dark mb-1 flex items-center gap-2"><i class="fas fa-landmark text-[10px] text-mac-accent"></i> ${g.t}</div>
                    <p class="text-[12px] text-gray-500 leading-relaxed">${g.d}</p>
                </div>`).join('');
        }
        renderGlosario();

/* ── Block 3 ── */
(() => {
        const D = [
            // 1. LABORAL
            {id:'despido-injustificado',area:'Laboral',name:'Demanda por despido injustificado y recargos',law:'Art. 168 Código del Trabajo',days:60,kind:'weekdays',from:'Fecha de entrega de la carta de despido',events:['despido'],plain:'Si lo despidieron sin motivo real o por necesidades de la empresa que no son ciertas, la ley le permite reclamar ante el tribunal.',do:['Escriba de puño y letra en el finiquito: "Me reservo el derecho a demandar por despido injustificado"','Guarde la carta de despido y todas sus liquidaciones','Consulte con un abogado antes de que pasen los 60 días hábiles'],docs:['Carta de despido recibida','Contrato de trabajo con anexos','Últimas 3 liquidaciones de sueldo','Cartola de cotizaciones de AFP'],note:'El plazo se amplía a 90 días hábiles si presentó reclamo previo en la Inspección del Trabajo.',benefit:'Recibir un recargo económico de 30% a 100% adicional sobre sus años de servicio, más aviso previo y vacaciones pendientes.'},
            {id:'despido-nulo',area:'Laboral',name:'Nulidad del despido por cotizaciones impagas (Ley Bustos)',law:'Art. 162 Código del Trabajo',events:['despido','nopago'],plain:'Si al momento de echarlo su empleador no le tenía pagadas las imposiciones de AFP, Fonasa o Seguro de Cesantía, el despido no es válido.',do:['Revise su cartola histórica de AFP en internet','No firme finiquito sin verificar que las cotizaciones estén pagadas al día','Exija el pago de sus sueldos mientras no regularicen la deuda'],docs:['Cartola de cotizaciones con meses impagos','Carta de despido','Contrato de trabajo'],benefit:'El empleador debe seguir pagándole su sueldo completo todos los meses hasta que pague la totalidad de las imposiciones adeudadas.'},
            {id:'despido-tutela',area:'Laboral',name:'Tutela laboral por maltrato, acoso o discriminación',law:'Art. 486 Código del Trabajo',days:60,kind:'weekdays',from:'Fecha en que ocurrió el maltrato o despido',events:['despido'],plain:'Protección si sufrió humillaciones, acoso laboral o sexual, amenazas o si lo despidieron por estar con licencia médica o por haber reclamado sus derechos.',do:['Guarde capturas de pantalla de WhatsApp, correos y audios','Identifique compañeros de trabajo que hayan visto la situación','No borre mensajes de sus jefaturas'],docs:['Mensajes de texto, correos o audios de jefes','Partes médicos o licencias por estrés laboral','Denuncias internas o ante la Inspección'],benefit:'Detener los abusos y recibir una indemnización especial de 6 a 11 sueldos completos por el daño moral sufrido.'},
            {id:'nopago-sueldos',area:'Laboral',name:'Cobro de sueldos, horas extras y finiquito pendiente',law:'Art. 510 Código del Trabajo',months:6,kind:'months',from:'Fecha de término del trabajo o de la deuda',events:['nopago','despido'],plain:'Permite obligar judicialmente a su empleador a pagar remuneraciones atrasadas, comisiones, horas extras y feriados adeudados.',do:['Calcule el monto exacto que le quedaron debiendo','Reúna comprobantes de asistencia o mensajes que demuestren que trabajó','No deje pasar más de 6 meses desde el fin del contrato'],docs:['Contrato de trabajo','Liquidaciones de sueldo impagas o firmadas','Registro de asistencia o libro de control','Comprobantes de transferencias bancarias'],benefit:'Recuperar la totalidad del dinero que ganó con su trabajo, reajustado con intereses legales.'},
            {id:'nopago-autodespido',area:'Laboral',name:'Autodespido o despido indirecto por faltas del empleador',law:'Art. 171 Código del Trabajo',days:60,kind:'weekdays',from:'Fecha del envío de la carta de autodespido',events:['nopago','despido'],plain:'Si la empresa no le paga el sueldo, no paga cotizaciones o no cuida su seguridad, usted puede renunciar y demandar para que le paguen todas sus indemnizaciones legales.',do:['Consulte primero con un abogado para redactar correctamente la carta de autodespido','Envíe carta certificada a la empresa y a la Inspección del Trabajo simultáneamente','No abandone su puesto antes de asesorarse'],docs:['Cartola de cotizaciones de AFP impagas','Comprobantes de no pago de remuneraciones','Contrato de trabajo'],benefit:'Salir de un mal trabajo cobrando todas sus indemnizaciones por años de servicio más un recargo del 50% al 80%.'},

            // 2. VIF Y PROTECCIÓN
            {id:'vif-cautelar',area:'Familia / Urgencias',name:'Medidas de protección urgentes y alejamiento del agresor',law:'Art. 92 Ley 19.968 / Ley 20.066',events:['vif'],plain:'Solicitud inmediata ante el Tribunal de Familia o Fiscalía para ordenar la salida del agresor de la casa, prohibición de acercarse y rondas de Carabineros.',do:['Si hay peligro ahora mismo, llame de inmediato al 149 (Fono Familia) o 133 de Carabineros','Acuda al consultorio (CESFAM) o urgencia del Hospital de Puerto Montt para constatar lesiones','Guarde mensajes de texto, audios o fotos de amenazas'],docs:['Comprobante de denuncia en Carabineros o PDI','Dato de atención médica de urgencia','Mensajes de WhatsApp o audios de amenazas'],benefit:'Proteger su vida y la de sus seres queridos de inmediato, asegurando que el agresor deba abandonar la vivienda.'},
            {id:'vif-demanda',area:'Familia',name:'Demanda por violencia intrafamiliar y uso exclusivo del hogar',law:'Ley 20.066 y Código Procesal Penal',events:['vif'],plain:'Juicio para sancionar judicialmente agresiones físicas o psicológicas, fijar pensión de alimentos provisoria y entregarle a usted el uso exclusivo de la vivienda familiar.',do:['Ordene los hechos cronológicamente con fechas y lugares','Guarde copia de todas las denuncias realizadas con anterioridad','Solicite evaluación en el Centro de la Mujer o CAVI'],docs:['Certificados de matrimonio o nacimiento de hijos','Informes psicológicos o médicos','Testimonios de familiares o vecinos'],benefit:'Asegurar que usted y sus hijos o nietos se queden con el hogar y reciban manutención garantizada por ley.'},

            // 3. FAMILIA Y NIÑOS
            {id:'familia-alimentos',area:'Familia',name:'Pensión de alimentos o aumento de pensión para hijos y nietos',law:'Ley 14.908 y Ley 21.484 (Pago Efectivo)',events:['familia'],plain:'Exige ante el juez que el padre o madre pague mensualmente el dinero necesario para alimentación, colegio, salud, ropa y vivienda de los niños y jóvenes hasta los 21 años (o 28 si estudian).',do:['Haga una lista mensual con los gastos reales del niño (comida, colegio, luz, agua, arriendo, remedios)','Guarde boletas de compras y matrículas','Si el deudor no paga, la ley permite retener dineros de sus cuentas bancarias, devolución de impuestos y fondos de AFP'],docs:['Certificado de nacimiento de los hijos','Boletas y comprobantes de gastos mensuales','Liquidación de sueldo del demandado si la tiene'],benefit:'Garantizar el dinero necesario para la vida y educación de sus hijos con retención judicial obligatoria.'},
            {id:'familia-cuidado',area:'Familia',name:'Cuidado personal (tuición) de hijos o nietos',law:'Arts. 224 y 225 Código Civil',events:['familia'],plain:'Trámite legal para que el juez reconozca formalmente que los niños viven y están bajo el cuidado responsable de usted (madre, padre o abuelos).',do:['Acredite que el niño vive con usted de forma estable','Reúna antecedentes de matrícula escolar y controles médicos al día','Pida apoyo de vecinos o profesores que puedan testificar'],docs:['Certificados de nacimiento','Certificados de alumno regular y libreta de notas','Informes de control de salud infantil'],benefit:'Tener el respaldo legal para representar a los niños en colegios, salud, postular a subsidios y evitar que se los lleven sin permiso.'},
            {id:'familia-visitas',area:'Familia',name:'Relación directa y regular (Visitas para padres y abuelos)',law:'Art. 229 y 229-2 Código Civil',events:['familia'],plain:'Fija días, fines de semana, vacaciones y fechas especiales para que los padres o abuelos puedan compartir con los niños sin peleas ni impedimentos.',do:['Proponga un calendario razonable que no altere los horarios escolares del niño','Recuerde que los abuelos tienen derecho propio establecido por ley a visitar a sus nietos','Evite discusiones frente a los menores'],docs:['Certificados de parentesco (nacimiento de hijos o nietos)','Propuesta clara de días y horarios de visitas'],benefit:'Poder ver y compartir con sus hijos o nietos con la seguridad de un horario ordenado por el juez.'},

            // 4. ARRIENDO Y VIVIENDA
            {id:'arriendo-devolucion',area:'Civil / Inmobiliario',name:'Juicio exprés "Devuélveme mi casa" por no pago de arriendo',law:'Ley 21.461 y Ley 18.101',events:['arriendo'],plain:'Procedimiento judicial rápido para desalojar a arrendatarios que no pagan el arriendo y embargar bienes para cobrar la deuda acumulada en pocos días.',do:['Reúna el contrato de arriendo firmado','Haga una lista de los meses y cuentas de luz/agua que le deben','No intente cortar servicios ni cambiar candados por la fuerza, la ley lo protege'],docs:['Contrato de arriendo (ideal firmado en notaría)','Boletas de luz y agua impagas','Historial de pagos o mensajes de cobro'],benefit:'Recuperar las llaves de su casa o departamento rápidamente y cobrar todos los meses impagos.'},
            {id:'arriendo-defensa-inquilino',area:'Civil',name:'Defensa de arrendatario y devolución del mes de garantía',law:'Ley 18.101 de Arrendamiento Urbano',events:['arriendo'],plain:'Protege al arrendatario cuando el dueño no devuelve el mes de garantía sin motivo justificado, corta la luz ilegalmente o exige desalojo sin respetar los plazos legales.',do:['Entregue la casa limpia y fotografíe el estado de entrega','Firme un acta de entrega de llaves ante testigos','Exija la liquidación detallada de la garantía dentro de 60 días'],docs:['Comprobante de depósito de la garantía inicial','Acta o mensajes de entrega de llaves','Fotos del estado en que dejó el inmueble'],benefit:'Recuperar su dinero de garantía íntegro y contar con el tiempo legal de aviso (mínimo 2 meses) para mudarse con calma.'},
            {id:'arriendo-precario',area:'Civil / Tierras',name:'Juicio de precario (Recuperar terreno o casa ocupada sin permiso)',law:'Art. 2195 inc. 2° Código Civil',events:['arriendo','vecino'],plain:'Demanda para recuperar un inmueble ocupado por un tercero, familiar o desconocido que no paga arriendo ni tiene contrato, solo por mera tolerancia o ignorancia.',do:['Acredite ser el dueño exclusivo con la inscripción del Conservador','Identifique con nombre y RUT a las personas que ocupan el lugar','No recurra a la violencia, el juez ordenará el desalojo con auxilio policial'],docs:['Copia de inscripción de dominio vigente en el Conservador (CBR)','Escritura de compraventa de la propiedad','Fotos de la vivienda o terreno ocupado'],benefit:'Recuperar la posesión material y el uso total de su casa o parcela mediante orden de desalojo judicial.'},

            // 5. DEMANDADO / RECEPTOR JUDICIAL
            {id:'demandado-oposicion',area:'Civil / Cobranzas',name:'Defensa en juicio ejecutivo (Evitar embargo por deuda)',law:'Arts. 459 y 464 CPC',days:4,kind:'weekdays',from:'Fecha exacta de la notificación del receptor',events:['demandado'],plain:'Defensa urgente ante una demanda de banco o casa comercial para alegar que la deuda ya prescribió, que fue pagada o que los intereses cobrados son abusivos.',do:['No ignore al receptor ni esconda el papel amarillo/blanco que le entregaron','Fíjese en la fecha exacta de notificación','Acuda a un abogado de inmediato porque el plazo de defensa es de solo 4 u 8 días hábiles'],docs:['Demanda y requerimiento de pago entregado por el receptor','Comprobantes de pago previos si existen','Cédula de identidad'],note:'Plazo crítico de 4 a 8 días hábiles según el lugar de la notificación.',benefit:'Frenar el juicio, evitar que le embarguen sus bienes o cuentas y buscar la extinción legal de la deuda.'},
            {id:'demandado-terceria',area:'Civil',name:'Tercería de posesión (Salvar los bienes de mi casa por deuda ajena)',law:'Arts. 518 y sgtes. CPC',events:['demandado'],plain:'Trámite para demostrar al juez que los muebles, televisor, refrigerador o auto de la casa son suyos y no del deudor que están demandando (ej: deudas de un hijo o ex pareja).',do:['Pida las boletas o facturas de los electrodomésticos a su nombre','Acompañe certificado de residencia o contrato de arriendo a su nombre','Actúe antes de que el receptor venga a retirar los bienes'],docs:['Boletas o facturas de los bienes a su nombre','Certificado de residencia de la Junta de Vecinos','Contrato de arriendo de la casa'],benefit:'Levantar el embargo de sus bienes para que el receptor judicial no se lleve las cosas de su casa.'},
            {id:'demandado-prescripcion',area:'Civil',name:'Prescripción de deudas y limpieza de antecedentes comerciales (DICOM)',law:'Arts. 2514 y 2515 Código Civil',events:['demandado','deuda'],plain:'Permite que el juez declare legalmente extinguidas las deudas que las casas comerciales o bancos dejaron estar sin cobrar durante años.',do:['Obtenga su informe de deudas de la CMF o Dicom','Verifique cuándo fue la última cuota impaga (1 año para pagarés, 3 a 5 años para contratos)','Exija el borrado de sus antecedentes comerciales una vez declarada la prescripción'],docs:['Informe de deudas de la Comisión para el Mercado Financiero (CMF)','Copia de la demanda si fue notificado'],benefit:'Liberarse definitivamente de la deuda y recuperar su tranquilidad crediticia.'},

            // 6. DEUDAS / COBROS PENDIENTES
            {id:'deuda-cobro-pagare',area:'Civil / Comercial',name:'Cobro de pagaré, cheque o dinero prestado',law:'Ley 18.092 y Arts. 434 CPC',days:365,kind:'calendar',from:'Fecha de vencimiento del pagaré o cheque',events:['deuda'],plain:'Demanda ejecutiva para embargar cuentas o bienes de quien le pidió dinero prestado o le debe dinero respaldado por un cheque o pagaré firmado.',do:['Conserve el cheque protestado o pagaré original en lugar seguro','No deje pasar más de 1 año desde el vencimiento para no perder la vía ejecutiva','Verifique si el deudor tiene propiedades o vehículos a su nombre'],docs:['Pagaré original firmado en notaría','Cheque protestado por el banco','Contrato de mutuo o préstamo'],benefit:'Recuperar su dinero prestado con reajustes e intereses de forma forzada a través del tribunal.'},
            {id:'deuda-incumplimiento',area:'Civil',name:'Demanda por incumplimiento de contrato y promesas de pago',law:'Art. 1489 Código Civil',years:5,kind:'years',from:'Fecha en que debían pagarle o cumplir',events:['deuda'],plain:'Demanda cuando una persona o empresa no cumplió un acuerdo formal de pago, venta o servicio prometido.',do:['Reúna correos, contratos y conversaciones de WhatsApp','Acredite que usted sí cumplió su parte del trato','Solicite una indemnización por el tiempo y dinero perdido'],docs:['Contrato firmado o cotización aceptada','Transferencias bancarias realizadas','Mensajes y correos de reconocimiento de deuda'],benefit:'Exigir que le entreguen el dinero adeudado más una compensación por los perjuicios causados.'},

            // 7. DIVORCIO Y SEPARACIÓN
            {id:'divorcio-mutuo',area:'Familia',name:'Divorcio de mutuo acuerdo (Rápido y de común acuerdo)',law:'Art. 55 Ley 19.947',events:['divorcio'],plain:'Trámite conjunto y amigable cuando ambos cónyuges están de acuerdo en divorciarse y llevan más de 1 año viviendo separados.',do:['Acrediten que llevan al menos 1 año viviendo en domicilios distintos','Acuerden la situación de alimentos y visitas de los hijos si los tienen','Firmen el acuerdo con un abogado para presentarlo al juez'],docs:['Certificado de matrimonio','Acta de cese de convivencia o certificados de residencia separados','Certificados de nacimiento de los hijos'],benefit:'Quedar legalmente soltero/a en pocas semanas, sin peleas ni juicios largos.'},
            {id:'divorcio-unilateral',area:'Familia',name:'Divorcio unilateral (Si su cónyuge se niega a firmar)',law:'Art. 55 inc. 3° Ley 19.947',events:['divorcio'],plain:'Demanda de divorcio que usted puede presentar de forma individual si su ex pareja no quiere firmar, está inubicable o no colabora, llevando 3 años de separación.',do:['Acredite los 3 años de separación con testigos o constancias','No necesita el consentimiento de su ex pareja','Consulte sobre la división de bienes o compensación económica'],docs:['Certificado de matrimonio','Constancias de cese de convivencia o datos de testigos','Certificados de nacimiento de los hijos'],benefit:'Obtener su sentencia de divorcio y libertad civil por orden del juez aunque la otra parte se oponga.'},
            {id:'divorcio-compensacion',area:'Familia',name:'Compensación económica por años dedicados al hogar',law:'Arts. 61 y 62 Ley 19.947',events:['divorcio'],plain:'Derecho a recibir un monto económico o parte de los bienes si usted no trabajó o trabajó menos por dedicarse a cuidar a los hijos y el hogar durante el matrimonio.',do:['Acredite sus años dedicados a la familia y la falta de cotizaciones laborales','Solicite el traspaso de dinero de los fondos de AFP de la ex pareja si no tiene bienes directos','Debe pedirse dentro del juicio de divorcio'],docs:['Certificado de matrimonio','Cartola histórica de cotizaciones de AFP','Certificados de nacimiento de los hijos'],benefit:'Recibir un pago justo en dinero, inmuebles o fondos previsionales por los años de esfuerzo dedicados a la familia.'},

            // 8. PROBLEMAS CON VECINOS Y TIERRAS
            {id:'vecino-deslindes',area:'Inmobiliario / Tierras',name:'Juicio de deslinde y fijación de límites (Corrieron el cerco)',law:'Arts. 842 y sgtes. Código Civil',events:['vecino'],plain:'Permite fijar con perito topógrafo y dron la línea divisoria exacta cuando el vecino corrió el cerco, desconoce los deslindes de la escritura o se apropió de terreno.',do:['No mueva el cerco por la fuerza sin orden judicial ni peritaje oficial','Reúna el plano del Conservador (CBR) y la escritura de compraventa','Solicite un levantamiento topográfico o peritaje georreferenciado','Consulte antes de que el vecino consolide posesión'],docs:['Inscripción de dominio vigente del Conservador (CBR)','Escritura de compraventa con medidas y deslindes','Plano de subdivisión o loteo archivado','Fotos aéreas o terrestres de los cercos actuales'],benefit:'Recuperar los metros cuadrados usurpados, fijar el cerco definitivo con fuerza de ley y proteger la plusvalía de su propiedad.'},
            {id:'vecino-obranueva',area:'Civil / Urbanístico',name:'Paralización de obra nueva o construcción vecina ilegal',law:'Arts. 930 Código Civil / Ley Urbanismo',days:365,kind:'calendar',from:'Fecha de inicio de la construcción vecina',events:['vecino'],plain:'Permite suspender judicialmente y ordenar la demolición de obras del vecino que invadan su predio, violen distanciamientos, boten aguas lluvias o amenacen ruina.',do:['Fotografíe y grabe en video el avance de la obra con fecha','Solicite fiscalización inmediata en la Dirección de Obras Municipales (DOM)','Conserve comprobantes de reclamos y notificaciones','Actúe antes de que se cumpla 1 año desde el inicio de la construcción'],docs:['Fotografías fechadas de la construcción vecina','Reclamos ingresados a la Municipalidad o DOM','Certificado de Informaciones Previas (CIP)','Peritaje técnico o fotográfico'],note:'Plazo fatal de 1 año desde el inicio de los trabajos para interponer la denuncia de obra nueva.',benefit:'Frenar de inmediato una obra ilegal antes de que se termine y obligar a demoler o corregir los daños estructurales.'},
            {id:'vecino-servidumbre',area:'Inmobiliario / Tierras',name:'Constitución o defensa de servidumbre de paso (Cierre de camino)',law:'Arts. 847 y sgtes. Código Civil',events:['vecino'],plain:'Garantiza el derecho a transitar y salir a camino público cuando un vecino cierra un portón, bloquea un paso histórico o su parcela quedó aislada (enclavada).',do:['No recurra a la fuerza ni rompa candados sin autorización judicial','Demuestre que su predio no tiene otra salida expedita al camino público','Reúna escrituras y planos que acrediten el paso tradicional','Realice un vuelo con dron para registrar el trazado del camino'],docs:['Títulos de dominio y escrituras de ambos predios','Plano de loteo o subdivisión que señale servidumbres','Registro audiovisual del bloqueo del camino','Historial de uso pacífico del paso'],benefit:'Asegurar acceso libre y permanente para personas y vehículos, inscribiendo la servidumbre en el Conservador de Bienes Raíces.'},
            {id:'vecino-posesoria',area:'Civil / Posesorio',name:'Querella posesoria de amparo o restitución (Ingresos ilegales)',law:'Arts. 916 y sgtes. Código Civil',days:365,kind:'calendar',from:'Fecha del acto de molestia o despojo',events:['vecino'],plain:'Protege la posesión pacífica de su terreno frente a vecinos o terceros que ingresan sin permiso, talan árboles, instalan animales o perturban su tranquilidad.',do:['Acredite que ha poseído el terreno de forma tranquila durante el último año','Deje constancia o denuncia en Carabineros por el ingreso o turbación','No deje pasar el plazo de 1 año desde el primer acto de molestia','Reúna testimonios de otros vecinos colindantes'],docs:['Constancia o parte policial','Testigos que acrediten posesión','Fotos y videos fechados','Comprobantes de pago de contribuciones o mejoras'],note:'Plazo de 1 año contado desde el acto de molestia o despojo para ejercer la acción posesoria.',benefit:'Restablecer la posesión de forma rápida ante el tribunal, sin tener que esperar un juicio largo de dominio.'},
            {id:'vecino-molestias',area:'Policía Local / Administrativo',name:'Denuncia por ruidos molestos, humos o actividades clandestinas',law:'Ordenanzas Municipales / DS 38 MMA / Art. 20 CPR',events:['vecino'],plain:'Vía legal para frenar ruidos excesivos y reiterados, talleres clandestinos, malos olores, humo o actividades comerciales no autorizadas en zona residencial o rural.',do:['Registre grabaciones de audio y video con fecha y hora exactas','Llame a Seguridad Ciudadana o Carabineros para obtener partes de infracción','Verifique en la Municipalidad si el vecino cuenta con patente o permisos','Evalúe denuncia en Policía Local o Recurso de Protección'],docs:['Audios y videos con sello de tiempo','Número de partes o constancias policiales/municipales','Informes médicos si hay afectación al descanso o salud','Reclamos formales ante la Municipalidad'],benefit:'Aplicar multas, clausurar actividades ilegales o paralizar actividades que vulneren su derecho a vivir en un medio libre de contaminación.'},
            {id:'vecino-mediacion',area:'Extrajudicial / Negociación',name:'Mediación vecinal y transacción notarial (Acuerdo definitivo)',law:'Art. 2446 Código Civil',events:['vecino'],plain:'Instancia guiada por un abogado mediador para resolver el conflicto de forma pacífica y firmar un acuerdo con fuerza de sentencia judicial definitiva (cosa juzgada).',do:['Identifique los puntos mínimos y máximos en los que está dispuesto a ceder','Proponga una reunión formal asistida por abogado','Evite discusiones informales que empeoren la convivencia','Firme el acuerdo por escritura pública o transacción notarial'],docs:['Borrador de puntos en conflicto','Propuestas técnicas o planos de acuerdo','Datos de contacto del vecino colindante'],benefit:'Solucionar el conflicto en pocos días, evitar altos costos judiciales y dejar reglas claras y obligatorias para siempre.'},

            // 9. DELITOS Y ESTAFAS
            {id:'delito-querella',area:'Penal',name:'Querella criminal por estafa telefónica, bancaria o robo',law:'Arts. 467 Código Penal / Ley 20.009 (Fraudes)',events:['delito'],plain:'Acción penal para que la Fiscalía y la PDI investiguen el fraude, congelen cuentas bancarias de los delincuentes y el banco restituya su dinero.',do:['Bloquee inmediatamente sus tarjetas y claves en el banco','Guarde capturas de pantalla de chats, correos, números de teléfono y transferencias','Presente denuncia formal ante Carabineros o PDI'],docs:['Cartola bancaria con las transferencias fraudulentas','Capturas de pantalla de mensajes y llamadas','Constancia de reclamo en el banco'],benefit:'Perseguir penalmente a los estafadores y exigir la devolución del dinero sustraído bajo la ley de fraudes bancarios.'},
            {id:'delito-dano',area:'Civil / Penal',name:'Demanda civil de indemnización de perjuicios por delito',law:'Art. 2314 y 2332 Código Civil',years:4,kind:'years',from:'Fecha del delito o daño',events:['delito','dano'],plain:'Demanda para obligar al culpable a pagarle todo el valor de lo sustraído, gastos médicos y una indemnización por el daño moral y angustia vivida.',do:['Reúna boletas de gastos médicos, psicológicos o de reparación de bienes','Acompañe copia de la sentencia penal o formalización de la Fiscalía','Demuestre el impacto económico y emocional que le causó el hecho'],docs:['Parte policial y datos de la causa penal (RUC)','Boletas y facturas de gastos derivados del hecho','Informes médicos o peritajes de daños'],benefit:'Obtener una compensación económica total por los perjuicios y el sufrimiento ocasionado por el delito.'},

            // 10. HERENCIAS Y SUCESIONES
            {id:'herencia-posesion-efectiva',area:'Sucesorio',name:'Tramitación de posesión efectiva en Registro Civil o Tribunales',law:'Ley 19.903 y Código Civil',events:['herencia'],plain:'Trámite obligatorio para que los herederos queden legalmente como dueños de las propiedades, vehículos, ahorros y fondos previsionales de un familiar fallecido.',do:['Solicite el certificado de defunción para todo trámite en el Registro Civil','Haga un inventario de todos los bienes (casas, autos, cuentas, depósitos)','No firme poderes amplios sin asesoría legal'],docs:['Certificado de defunción del familiar','Certificados de nacimiento de todos los hijos','Certificado de matrimonio','Escrituras de propiedades y certificados de dominio del Conservador (CBR)'],benefit:'Inscribir los bienes a nombre de los herederos y poder disponer legalmente de la herencia sin trabas.'},
            {id:'herencia-particion',area:'Sucesorio',name:'Juicio de partición y división de bienes hereditarios',law:'Arts. 1317 y sgtes. Código Civil',events:['herencia'],plain:'Procedimiento judicial cuando los herederos no se ponen de acuerdo para vender la casa familiar o cuando uno de ellos se tomó la propiedad sin dejar entrar a los demás.',do:['Intente primero una mediación o acuerdo extrajudicial de venta','Si no hay acuerdo, solicite la designación de un juez árbitro partidor','Se tasará el inmueble para venderlo a precio de mercado y repartir el dinero'],docs:['Certificado de posesión efectiva inscrita en el Conservador','Inscripciones especiales de herencia','Tasación o avalúo fiscal de las propiedades'],benefit:'Vender la propiedad a su valor real de mercado y entregar a cada heredero la parte exacta de dinero que le corresponde.'},
            {id:'herencia-testamento',area:'Sucesorio',name:'Reforma de testamento y defensa de legítimas forzosas',law:'Arts. 1181 y 1216 Código Civil',years:4,kind:'years',from:'Fecha de conocimiento del testamento',events:['herencia'],plain:'Permite anular o corregir testamentos donde se dejó fuera injustamente a un hijo o cónyuge violando las asignaciones forzosas que la ley chilena protege.',do:['Obtenga copia autorizada del testamento en la notaría correspondiente','Acredite su calidad de hijo o cónyuge con certificados de parentesco','Consulte antes de que pasen 4 años desde la apertura de la sucesión'],docs:['Copia autorizada del testamento','Certificados de nacimiento y matrimonio','Auto de posesión efectiva'],benefit:'Recuperar su porcentaje legal y forzoso de la herencia que le correspondía como heredero legítimo.'},

            // 11. ACCIDENTES DE TRÁNSITO
            {id:'transito-policialocal',area:'Policía Local / Civil',name:'Demanda civil por daños en choque ante el Juzgado de Policía Local',law:'Ley 18.290 de Tránsito y Ley 18.287',months:6,kind:'months',from:'Fecha del accidente de tránsito',events:['transito'],plain:'Demanda contra el conductor responsable y el dueño del vehículo causante del choque para que paguen la reparación del auto, gastos médicos y la pérdida de valor.',do:['Exija que Carabineros tome la denuncia y remita el parte al Juzgado de Policía Local','Fotografíe la posición de los autos, patentes, semáforos y daños','Pida al menos dos presupuestos en talleres mecánicos establecidos'],docs:['Parte policial con número de causa en Policía Local','Fotografías fechadas del accidente y de los daños','Presupuestos de reparación de talleres mecánicos','Boletas de gastos médicos si hubo lesionados'],benefit:'Cobrar el costo total del arreglo de su vehículo, días sin poder trabajar y gastos médicos derivados del accidente.'},
            {id:'transito-soap',area:'Seguros / Civil',name:'Cobro de seguro obligatorio SOAP y gastos médicos',law:'Art. 21 Ley 18.490',years:1,kind:'years',from:'Fecha del accidente o defunción',events:['transito'],plain:'Cobro inmediato al seguro obligatorio SOAP por gastos de hospitalización, medicamentos, tratamientos e indemnización por incapacidad o fallecimiento.',do:['Solicite certificado de Carabineros que acredite la ocurrencia del accidente','Guarde todas las boletas de atención médica, farmacia y exámenes','Presente el cobro a la compañía aseguradora dentro de 1 año'],docs:['Certificado de accidente emitido por el tribunal o Carabineros','Boletas y facturas de gastos hospitalarios y médicos','Póliza o comprobante del SOAP'],benefit:'Reembolso de hasta 300 UF en gastos médicos y pago de indemnizaciones directas por incapacidad.'},

            // 12. CONSUMIDOR Y PRODUCTOS
            {id:'producto-garantia',area:'Consumidor',name:'Garantía legal de 6 meses (Cambio, devolución o reparación)',law:'Arts. 20 y 21 Ley 19.496',months:6,kind:'months',from:'Fecha de compra o recepción del producto',events:['producto'],plain:'Si compró un producto que salió malo, defectuoso o no sirve para lo prometido, la ley le otorga a usted el derecho a elegir entre la devolución de su dinero, el cambio por uno nuevo o la reparación gratis.',do:['Guarde la boleta física o comprobante de pago con tarjeta','Exija el cumplimiento de su garantía legal ante la tienda o empresa','Si compró por internet, tiene 10 días para devolverlo sin motivo (derecho a retracto)'],docs:['Boleta o factura de compra','Fotografías o videos de la falla del producto','Registro de reclamo presentado a la tienda'],benefit:'Recuperar su dinero íntegro o recibir un producto nuevo sin tener que aceptar notas de crédito forzadas.'},
            {id:'producto-cobros-indebidos',area:'Consumidor',name:'Reclamo por cobros indebidos, seguros no contratados o cortes de servicio',law:'Ley 19.496 del Consumidor',years:2,kind:'years',from:'Fecha del cobro o infracción',events:['producto'],plain:'Acción judicial contra casas comerciales, bancos o empresas de servicios básicos (luz, agua, internet) que aplican cobros fantasmas, comisiones no pactadas o cortan servicios injustamente.',do:['Revise detalladamente su cartola bancaria o boleta de servicio','Presente reclamo formal por escrito ante la empresa exigiendo número de ingreso','Conserve constancia del reclamo para llevarlo a Policía Local'],docs:['Boletas o estados de cuenta con los cobros objetados','Comprobante de reclamo ante SERNAC o la empresa','Contrato de servicio original si lo tiene'],benefit:'Devolución de los cobros en exceso con intereses, cese de cobros indebidos e indemnización por los perjuicios causados.'},

            // 13. AUTORIDAD Y SERVICIOS PÚBLICOS
            {id:'autoridad-proteccion',area:'Constitucional',name:'Recurso de protección ante la Corte de Apelaciones de Puerto Montt',law:'Art. 20 Constitución Política de la República',days:30,kind:'calendar',from:'Fecha del acto, omisión o resolución arbitraria',events:['autoridad'],plain:'Acción judicial urgente ante los ministros de la Corte de Apelaciones para frenar actos ilegales o arbitrarios de organismos públicos, municipalidades o Isapres que vulneren su salud, propiedad o derechos fundamentales.',do:['Anote la fecha exacta en que le notificaron la decisión o sufrió el acto ilegal','Reúna el documento o resolución oficial que lo perjudicó','Consulte de inmediato porque el plazo es fatal de 30 días corridos'],docs:['Copia del acto administrativo, carta o resolución impugnada','Pruebas documentales del perjuicio sufrido','Cédula de identidad'],note:'Plazo fatal de 30 días corridos contados desde que se conoció el acto u omisión.',benefit:'Que la Corte de Apelaciones ordene suspender el acto injusto de inmediato y restablezca sus derechos protegidos.'},
            {id:'autoridad-reposicion',area:'Administrativo',name:'Recurso de reposición y recurso jerárquico administrativo',law:'Arts. 54 y 59 Ley 19.880',days:5,kind:'weekdays',from:'Fecha de notificación del acto administrativo',events:['autoridad'],plain:'Reclamo formal para que el mismo jefe del servicio público o el Ministro de la cartera anulen una multa, rechazo de solicitud o resolución que le perjudica injustamente.',do:['Descargue la resolución completa con su fecha de notificación formal','Fundamente los errores de hecho y de derecho cometidos por la institución','Acompañe antecedentes técnicos y jurídicos de respaldo'],docs:['Resolución administrativa que se impugna','Certificado de notificación','Documentos y pruebas de descargo'],benefit:'Anular multas o sanciones injustas directamente en la institución pública sin tener que iniciar un juicio costoso.'},
            {id:'autoridad-licencias',area:'Salud / Seguridad Social',name:'Reclamo por licencias médicas rechazadas ante COMPIN y SUSESO',law:'DS 3 Ministerio de Salud / Ley 16.395',days:30,kind:'weekdays',from:'Fecha de la resolución de rechazo',events:['autoridad'],plain:'Apelación formal cuando la COMPIN o su ISAPRE le rechazó injustamente el pago de sus licencias médicas acusando que "no hay reposo justificado".',do:['Pida a su médico tratante un informe clínico detallado y actualizado','Reúna todos los exámenes, recetas y bonos de atención médica','Presente la apelación ante la SUSESO dentro de plazo legal'],docs:['Copia de las licencias médicas rechazadas','Informe médico clínico extendido','Exámenes de laboratorio, radiografías o recetas'],benefit:'Obligar al pago íntegro de su subsidio de incapacidad laboral correspondiente a los días de reposo médico.'},

            // 14. EMPRESA Y PYMES
            {id:'empresa-cobro-facturas',area:'Comercial',name:'Cobro judicial de facturas impagas (Ley de Pago a 30 días)',law:'Ley 19.983 y Ley 21.131',years:1,kind:'years',from:'Fecha de vencimiento de la factura',events:['empresa'],plain:'Demanda ejecutiva rápida para embargar y cobrar facturas que clientes o empresas contratistas se niegan a pagar tras recibir sus productos o servicios.',do:['Verifique que la factura electrónica cuente con acuse de recibo de mercaderías','Prepare la copia cedible electrónica con mérito ejecutivo del SII','Actúe antes de que pase 1 año desde el vencimiento para no perder la vía ejecutiva'],docs:['Factura electrónica con constancia de acuse de recibo','Guía de despacho firmada o comprobante de entrega','Certificado de vigencia de su empresa'],benefit:'Embargar cuentas del deudor y recuperar el capital de trabajo de su negocio con intereses moratorios legales.'},
            {id:'empresa-contratos-socios',area:'Comercial',name:'Asesoría en contratos comerciales, sociedades y conflictos entre socios',law:'Código de Comercio y Ley 3.918',events:['empresa'],plain:'Orientación jurídica integral para redactar contratos comerciales seguros, resolver disputas entre socios, desvincular socios conflictivos o proteger marcas registradas.',do:['Revise los estatutos de constitución de su sociedad','Ordene las comunicaciones y acuerdos firmados entre las partes','No firme modificaciones de sociedad sin revisión legal previa'],docs:['Escritura de constitución de la sociedad y modificaciones','Estatutos actualizados y balance financiero','Contratos comerciales suscritos'],benefit:'Blindar el patrimonio de su emprendimiento y evitar demandas o pérdidas económicas por acuerdos ambiguos.'},

            // 15. DAÑOS E INDEMNIZACIONES GENERALES
            {id:'dano-indemnizacion',area:'Civil',name:'Demanda de indemnización de perjuicios (Daño material y daño moral)',law:'Art. 2314 y 2332 Código Civil',years:4,kind:'years',from:'Fecha en que ocurrió el hecho o daño',events:['dano'],plain:'Demanda civil para obligar al culpable de un accidente, negligencia, caída en local o daño a su propiedad a pagar todos los gastos materiales y una indemnización por el sufrimiento moral causado.',do:['Fotografíe y documente detalladamente los daños materiales sufridos','Guarde boletas de atención médica, medicamentos o presupuestos de arreglo','Identifique testigos presenciales del hecho'],docs:['Fotografías y videos fechados del hecho','Boletas y facturas de gastos incurridos','Informes médicos o peritajes de daños'],benefit:'Obtener una compensación económica justa que repare todo el daño patrimonial y moral sufrido.'}
        ];

        const E_LIST = [
            {
                id: 'despido',
                icon: 'fa-briefcase',
                title: 'Perdí mi trabajo o me despidieron',
                desc: 'Revisaremos si su despido fue injustificado, si le deben años de servicio, finiquito o tutela de derechos.',
                cat: 'laboral',
                catName: 'Laboral',
                deadline: 'Plazo fatal: 60 días hábiles',
                tagClass: 'urgent',
                tagIcon: 'fa-clock',
                keywords: 'despido despido injustificado trabajo finiquito carta despido 60 dias laborales inspectoria direccion del trabajo sueldos'
            },
            {
                id: 'nopago',
                icon: 'fa-money-bill-wave',
                title: 'No me han pagado mi sueldo o finiquito',
                desc: 'Le ayudaremos a cobrar sueldos impagos, cotizaciones atrasadas (Ley Bustos) o a tramitar autodespido.',
                cat: 'laboral',
                catName: 'Laboral',
                deadline: 'Plazo fatal: 60 días / 2 años',
                tagClass: 'urgent',
                tagIcon: 'fa-clock',
                keywords: 'sueldo no pago finiquito cotizaciones afp fonasa ley bustos autodespido 60 dias'
            },
            {
                id: 'demandado',
                icon: 'fa-envelope-open-text',
                title: 'Recibí una carta o cobro del tribunal',
                desc: 'Le explicaremos qué significa la notificación judicial y cómo defendernos antes de que venza el plazo fatal.',
                cat: 'deudas',
                catName: 'Defensa Judicial',
                deadline: 'Plazo fatal: 4 a 18 días hábiles',
                tagClass: 'urgent',
                tagIcon: 'fa-triangle-exclamation',
                keywords: 'demanda receptor judicial notificacion tribunal embargo 4 dias 8 dias 18 dias excepciones'
            },
            {
                id: 'arriendo',
                icon: 'fa-house-user',
                title: 'Problema con mi arriendo o mi casa',
                desc: 'Le ayudaremos si no le pagan el arriendo (Ley Devuélveme mi casa) o si quieren desalojarle ilegalmente.',
                cat: 'arriendo',
                catName: 'Arriendos',
                deadline: 'Ley 21.461: 10 días desalojo',
                tagClass: 'urgent',
                tagIcon: 'fa-house-lock',
                keywords: 'arriendo inquilino no paga no desaloja ley devuélveme mi casa 10 dias contrato arriendo garantía'
            },
            {
                id: 'vif',
                icon: 'fa-hand-holding-heart',
                title: 'Estoy viviendo violencia o amenazas',
                desc: 'Le orientaremos sobre medidas de protección urgente, alejamiento del agresor y resguardo para su familia.',
                cat: 'familia',
                catName: 'Familia',
                deadline: 'Protección urgente (24-48 hrs)',
                tagClass: 'urgent',
                tagIcon: 'fa-shield-heart',
                keywords: 'violencia intrafamiliar vif amenazas medidas cautelares proteccion tribunal de familia carabinero urgente 24 horas'
            },
            {
                id: 'autoridad',
                icon: 'fa-shield-halved',
                title: 'Un organismo público me perjudicó',
                desc: 'Revisaremos Recursos de Protección ante la Corte, licencias médicas rechazadas o resoluciones injustas.',
                cat: 'consumidor',
                catName: 'Constitucional',
                deadline: 'Plazo fatal: 30 días corridos',
                tagClass: 'urgent',
                tagIcon: 'fa-scale-balanced',
                keywords: 'recurso de proteccion corte de apelaciones compin licencias medicas suseso municipalidad 30 dias'
            },
            {
                id: 'transito',
                icon: 'fa-car-burst',
                title: 'Tuve un choque o accidente de tránsito',
                desc: 'Revisaremos la demanda en Policía Local, cobro de seguros SOAP y reparación de daños de su vehículo.',
                cat: 'consumidor',
                catName: 'Policía Local',
                deadline: 'Plazo fatal: 6 meses (JPL)',
                tagClass: 'warn',
                tagIcon: 'fa-car-burst',
                keywords: 'choque accidente transito juzgado de policia local jpl soap seguro obligatorio 6 meses'
            },
            {
                id: 'deuda',
                icon: 'fa-file-invoice-dollar',
                title: 'Alguien me debe dinero o me cobran deuda',
                desc: 'Analizaremos cómo cobrar un pagaré o cómo defendernos de deudas bancarias prescritas y limpiar DICOM.',
                cat: 'deudas',
                catName: 'Cobranza',
                deadline: 'Prescripción: 1 a 5 años',
                tagClass: 'warn',
                tagIcon: 'fa-hourglass-half',
                keywords: 'deuda pagaré cheque mutuo cobranza banco dicom prescripcion 1 año 5 años'
            },
            {
                id: 'vecino',
                icon: 'fa-house-chimney',
                title: 'Tengo un problema con un vecino',
                desc: 'Le ayudaremos con deslindes de terreno, cercos corridos, construcciones ilegales, servidumbres o ruidos.',
                cat: 'arriendo',
                catName: 'Propiedad',
                deadline: 'Acciones posesorias: 1 año',
                tagClass: 'warn',
                tagIcon: 'fa-tree',
                keywords: 'vecino deslinde cerco terreno camino servidumbre de paso obra nueva ruidos 1 año'
            },
            {
                id: 'empresa',
                icon: 'fa-store',
                title: 'Tengo un negocio o emprendimiento',
                desc: 'Le orientaremos sobre cobro de facturas impagas (Ley 30 días), contratos comerciales y socios.',
                cat: 'deudas',
                catName: 'Comercial',
                deadline: 'Cobro facturas: 1 año ejecutivo',
                tagClass: 'warn',
                tagIcon: 'fa-file-invoice',
                keywords: 'facturas cobro judicial empresas pymes ley pago a 30 dias contratos socios 1 año'
            },
            {
                id: 'delito',
                icon: 'fa-user-shield',
                title: 'Fui víctima de una estafa o delito',
                desc: 'Le indicaremos cómo presentar querella criminal, perseguir penalmente a los autores y recuperar dinero.',
                cat: 'consumidor',
                catName: 'Penal',
                deadline: 'Prescripción: 1 a 5 años',
                tagClass: 'warn',
                tagIcon: 'fa-handcuffs',
                keywords: 'estafa fraude robo delito querella fiscalia policia pdi indemnizacion'
            },
            {
                id: 'familia',
                icon: 'fa-children',
                title: 'Necesito ayuda con mis hijos o nietos',
                desc: 'Orientación sobre demanda o aumento de pensión de alimentos, cuidado personal (tuición) y visitas familiares.',
                cat: 'familia',
                catName: 'Familia',
                deadline: 'Pensión & Cuidado: Vigente',
                tagClass: 'ok',
                tagIcon: 'fa-heart',
                keywords: 'pension de alimentos alimentos menores hijos nietos tuicion cuidado personal visitas regimen comunicacional'
            },
            {
                id: 'divorcio',
                icon: 'fa-heart-crack',
                title: 'Quiero separarme o divorciarme',
                desc: 'Orientación sobre divorcio de común acuerdo o unilateral y reclamo de compensación económica familiar.',
                cat: 'familia',
                catName: 'Familia',
                deadline: 'Cese convivencia: 1 a 3 años',
                tagClass: 'ok',
                tagIcon: 'fa-calendar-days',
                keywords: 'divorcio separacion cese de convivencia compensacion economica mutuo acuerdo 1 año 3 años'
            },
            {
                id: 'producto',
                icon: 'fa-cart-shopping',
                title: 'Compré algo malo o me cobraron de más',
                desc: 'Le explicaremos su garantía legal de 6 meses (cambio o devolución) y cómo reclamar formalmente ante SERNAC.',
                cat: 'consumidor',
                catName: 'Consumidor',
                deadline: 'Garantía legal: 6 meses',
                tagClass: 'ok',
                tagIcon: 'fa-shield-halved',
                keywords: 'garantia legal sernac producto falla devolucion dinero 6 meses reclamo cobros indebidos'
            },
            {
                id: 'dano',
                icon: 'fa-triangle-exclamation',
                title: 'Sufrí un daño a mi propiedad o persona',
                desc: 'Le orientaremos sobre cómo demandar civilmente para que le paguen indemnización de perjuicios (daño moral y material).',
                cat: 'consumidor',
                catName: 'Civil',
                deadline: 'Prescripción civil: 4 años',
                tagClass: 'ok',
                tagIcon: 'fa-scale-balanced',
                keywords: 'indemnizacion perjuicios daño moral daño material lucro cesante demanda civil 4 años'
            },
            {
                id: 'herencia',
                icon: 'fa-scroll',
                title: 'Falleció un familiar y hay bienes',
                desc: 'Le ayudaremos con la posesión efectiva en el Registro Civil y la repartición ordenada de la herencia.',
                cat: 'arriendo',
                catName: 'Herencias',
                deadline: 'Sin plazo fatal (2 años exención)',
                tagClass: 'ok',
                tagIcon: 'fa-file-signature',
                keywords: 'herencia posesion efectiva fallecimiento intestada testamento particion bienes registro civil'
            }
        ];

        const E = E_LIST.map(e => [e.id, e.icon, e.title, e.desc]);

        const state = {event:null, action:null, last:null, area:'Todas', activeCat:'todas', searchQuery:''};

        function friendlyAction(p){
            const names = {
                'despido-injustificado': 'Reclamar despido injustificado y cobrar recargos',
                'despido-nulo': 'Cobrar sueldos por cotizaciones impagas (Ley Bustos)',
                'despido-tutela': 'Proteger mis derechos por maltrato, acoso o discriminación',
                'nopago-sueldos': 'Cobrar sueldos adeudados, horas extras y finiquito',
                'nopago-autodespido': 'Autodespedirme y cobrar todas mis indemnizaciones',
                'vif-cautelar': 'Medidas de protección urgentes y alejamiento del agresor',
                'vif-demanda': 'Demanda por violencia intrafamiliar y uso del hogar',
                'familia-alimentos': 'Pensión de alimentos o aumento de pensión para hijos/nietos',
                'familia-cuidado': 'Cuidado personal (tuición) de hijos o nietos',
                'familia-visitas': 'Visitas ordenadas para padres y abuelos',
                'arriendo-devolucion': 'Recuperar mi casa y cobrar arriendos (Ley Devuélveme mi casa)',
                'arriendo-defensa-inquilino': 'Defensa de arrendatario y devolución de garantía',
                'arriendo-precario': 'Recuperar casa o terreno ocupado sin permiso',
                'demandado-oposicion': 'Defenderme de un cobro judicial para evitar embargos',
                'demandado-terceria': 'Proteger los bienes de mi casa por deuda ajena',
                'demandado-prescripcion': 'Prescripción de deudas viejas y limpieza de DICOM',
                'deuda-cobro-pagare': 'Cobrar un pagaré, cheque o dinero prestado',
                'deuda-incumplimiento': 'Exigir cumplimiento de contrato e indemnización',
                'divorcio-mutuo': 'Divorcio rápido de mutuo acuerdo',
                'divorcio-unilateral': 'Divorcio unilateral (si no quieren firmar)',
                'divorcio-compensacion': 'Compensación económica por años dedicados al hogar',
                'vecino-deslindes': 'Fijar límites legales y recuperar terreno (Deslindes)',
                'vecino-obranueva': 'Paralizar obra o construcción vecina ilegal',
                'vecino-servidumbre': 'Exigir o proteger mi camino (Servidumbre de paso)',
                'vecino-posesoria': 'Frenar turbaciones e ingresos no autorizados',
                'vecino-molestias': 'Reclamar por ruidos molestos, humos o molestias',
                'vecino-mediacion': 'Llegar a un acuerdo formal y definitivo (Mediación)',
                'delito-querella': 'Querella criminal por estafa telefónica, bancaria o robo',
                'delito-dano': 'Demanda de indemnización de perjuicios por delito',
                'herencia-posesion-efectiva': 'Tramitar posesión efectiva en Registro Civil',
                'herencia-particion': 'Venta y repartición de casa o bienes heredados',
                'herencia-testamento': 'Reforma de testamento y defensa de herederos legítimos',
                'transito-policialocal': 'Demanda por choque y arreglo del auto en Policía Local',
                'transito-soap': 'Cobrar seguro obligatorio SOAP y gastos médicos',
                'producto-garantia': 'Garantía legal de 6 meses (cambio o devolución de dinero)',
                'producto-cobros-indebidos': 'Reclamar cobros indebidos de tiendas, bancos o servicios',
                'autoridad-proteccion': 'Recurso de Protección ante la Corte de Apelaciones',
                'autoridad-reposicion': 'Reclamar ante la institución pública para anular multas',
                'autoridad-licencias': 'Reclamar pago de licencias médicas ante COMPIN o SUSESO',
                'empresa-cobro-facturas': 'Cobro judicial de facturas impagas (Ley 30 días)',
                'empresa-contratos-socios': 'Blindaje de contratos comerciales y sociedades',
                'dano-indemnizacion': 'Demanda de indemnización por daño a mi propiedad o persona'
            };
            return names[p.id] || p.name;
        }

        const $ = id => document.getElementById(id);
        const text = d => d.toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
        const dateInput = () => new Date().toISOString().slice(0,10);
        function setMode(mode){ const cp=$('deadline-client-panel'), lp=$('deadline-lawyer-panel'), cb=$('deadline-client'), lb=$('deadline-lawyer'); if(cp) cp.classList.toggle('hidden',mode!=='client'); if(lp) lp.classList.toggle('hidden',mode!=='lawyer'); if(cb) cb.classList.toggle('active',mode==='client'); if(lb) lb.classList.toggle('active',mode==='lawyer'); if(mode==='client'||!lp) renderEvents(); else renderExpert(); }
        function step(n){
            ['deadline-events','deadline-actions','deadline-result'].forEach((id,i)=>{ const el = $(id); if(el) el.classList.toggle('hidden',i!==n-1); });
            
            // Stepper interactivo superior
            const s1 = $('step-btn-1'), s2 = $('step-btn-2'), s3 = $('step-btn-3');
            if (s1 && s2 && s3) {
                if (n === 1) {
                    s1.className = 'deadline-step-btn active';
                    s2.className = 'deadline-step-btn';
                    s3.className = 'deadline-step-btn';
                } else if (n === 2) {
                    s1.className = 'deadline-step-btn completed';
                    s2.className = 'deadline-step-btn active';
                    s3.className = 'deadline-step-btn';
                } else if (n === 3) {
                    s1.className = 'deadline-step-btn completed';
                    s2.className = 'deadline-step-btn completed';
                    s3.className = 'deadline-step-btn active';
                }
            }

            // Controles de navegación en el stepper
            const navControls = $('deadline-nav-controls');
            if (navControls) navControls.classList.toggle('hidden', n === 1);

            document.querySelectorAll('.deadline-step').forEach(x=>x.classList.toggle('active',Number(x.dataset.step)===n));
            const backBtn = $('deadline-back');
            if(backBtn) backBtn.classList.toggle('hidden',n===1);
            
            // Mantener la posición del lector en el asistente con offset para el header
            const container = document.getElementById('herramientas');
            if (container) {
                const headerOffset = 90;
                const elementPosition = container.getBoundingClientRect().top;
                if (elementPosition < 0 || elementPosition > 200) {
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
                }
            }
        }

        function deadlineBack(){
            if(state.event && state.action && document.getElementById('deadline-result').classList.contains('hidden') === false){
                state.action = null;
                step(2);
            } else {
                state.event = null;
                state.action = null;
                step(1);
            }
        }

        function resetDeadlineWizard(){
            state.event = null;
            state.action = null;
            resetEventFilters();
            step(1);
        }

        function filterEventsCat(cat, btn){
            state.activeCat = cat;
            document.querySelectorAll('#event-cat-filters .event-filter-pill').forEach(b => b.classList.remove('active'));
            if(btn) btn.classList.add('active');
            renderEvents();
        }

        function filterEventsList(query){
            state.searchQuery = (query || '').trim().toLowerCase();
            renderEvents();
        }

        function resetEventFilters(){
            state.activeCat = 'todas';
            state.searchQuery = '';
            const searchInput = $('event-search');
            if(searchInput) searchInput.value = '';
            const firstPill = document.querySelector('#event-cat-filters .event-filter-pill');
            if(firstPill){
                document.querySelectorAll('#event-cat-filters .event-filter-pill').forEach(b => b.classList.remove('active'));
                firstPill.classList.add('active');
            }
            renderEvents();
        }

        function renderEvents(){
            const grid = $('event-grid');
            if(!grid) return;
            const q = state.searchQuery || '';
            const cat = state.activeCat || 'todas';

            let items = E_LIST;
            if(cat !== 'todas'){
                items = items.filter(x => x.cat === cat);
            }
            if(q){
                items = items.filter(x => (x.title + ' ' + x.desc + ' ' + x.deadline + ' ' + x.catName + ' ' + (x.keywords || '')).toLowerCase().includes(q));
            }

            if(items.length === 0){
                grid.innerHTML = `
                    <div class="col-span-full py-8 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-6">
                        <i class="fas fa-search text-2xl text-slate-400 mb-2"></i>
                        <p class="text-[14px] font-bold text-slate-700">No encontramos situaciones para "${q}"</p>
                        <p class="text-[12px] text-slate-500 mt-1">Pruebe con otra palabra o seleccione "Todas las materias".</p>
                        <button type="button" class="mt-3 px-4 py-1.5 rounded-xl bg-mac-dark text-white text-[12px] font-bold hover:bg-mac-accent transition" onclick="resetEventFilters()">
                            Restablecer filtros
                        </button>
                    </div>
                `;
                return;
            }

            grid.innerHTML = items.map(e => `
                <button type="button" class="event-card text-left flex flex-col justify-between group transition-all" onclick="chooseEvent('${e.id}')">
                    <div>
                        <div class="flex items-start justify-between gap-2 mb-3">
                            <span class="event-icon shrink-0">
                                <i class="fas ${e.icon}"></i>
                            </span>
                            <div class="flex flex-col items-end gap-1">
                                <span class="deadline-tag ${e.tagClass}">
                                    <i class="fas ${e.tagIcon}"></i> ${e.deadline}
                                </span>
                                <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">${e.catName}</span>
                            </div>
                        </div>
                        <strong class="text-[14.5px] md:text-[15px] font-black text-mac-dark group-hover:text-mac-accent transition block mb-1.5 leading-snug">${e.title}</strong>
                        <span class="text-[12px] text-gray-500 leading-relaxed block">${e.desc}</span>
                    </div>
                    <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11.5px] font-bold text-mac-accent group-hover:text-mac-dark transition">
                        <span>Revisar cálculo y acciones</span>
                        <i class="fas fa-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
                    </div>
                </button>
            `).join('');
        }

        function chooseEvent(id){
            state.event = id;
            const ev = E_LIST.find(x => x.id === id) || { title: 'Situación seleccionada', icon: 'fa-scale-balanced', deadline: '', tagClass: 'urgent', tagIcon: 'fa-clock' };
            const actions = D.filter(x => (x.events || []).includes(id));
            $('deadline-actions').innerHTML = `
                <!-- Barra de Contexto y Navegación Paso 2 -->
                <div class="bg-gradient-to-r from-slate-50 via-white to-slate-50 border border-slate-200/90 rounded-2xl p-4 md:p-5 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                    <div class="flex items-center gap-3">
                        <span class="w-11 h-11 rounded-2xl bg-mac-dark text-white flex items-center justify-center text-lg shrink-0 shadow-sm">
                            <i class="fas ${ev.icon}"></i>
                        </span>
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="text-[10.5px] font-black uppercase tracking-wider text-slate-400">Paso 2 · Acciones Legales</span>
                                <span class="deadline-tag ${ev.tagClass} text-[10.5px] py-0.5 px-2.5">
                                    <i class="fas ${ev.tagIcon}"></i> ${ev.deadline}
                                </span>
                            </div>
                            <h3 class="font-black text-[16.5px] md:text-[18px] text-mac-dark leading-tight mt-0.5">${ev.title}</h3>
                            <p class="text-[12px] text-gray-500 mt-0.5">Elija la acción legal que necesita para ver plazos fatales, requisitos y cómputo de fechas:</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <button type="button" class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-[12.5px] font-bold border border-slate-300 shadow-xs transition" onclick="step(1)">
                            <i class="fas fa-arrow-left"></i> Cambiar situación
                        </button>
                    </div>
                </div>

                <div class="space-y-4 mt-2">
                    ${actions.map(a => {
                        let badge = a.days && a.days <= 10 ? 'urgent' : a.days == null ? 'advisory' : '';
                        let p = a.days ? (a.days <= 10 ? 'Atención urgente' : `${a.days} días de plazo legal`) : 'Orientación sin plazo fatal';
                        return `
                        <button type="button" class="action-card text-left w-full group" onclick="chooseAction('${a.id}')">
                            <!-- Fila Superior: Insignia de Plazo + Artículo Legal + Enlace de Acción -->
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 mb-3 border-b border-gray-100 w-full">
                                <div class="flex flex-wrap items-center gap-2">
                                    <span class="action-badge ${badge}">${p}</span>
                                    ${a.law ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11.5px] border border-slate-200/80"><i class="fas fa-scale-balanced text-mac-accent text-xs"></i> ${a.law}</span>` : ''}
                                </div>
                                <span class="inline-flex items-center gap-1.5 text-[12px] font-bold text-mac-accent group-hover:text-mac-dark transition sm:ml-auto bg-sky-50 px-3 py-1 rounded-lg border border-sky-100">
                                    Ver explicación y calcular fecha <i class="fas fa-chevron-right text-[10px] group-hover:translate-x-0.5 transition-transform"></i>
                                </span>
                            </div>

                            <!-- Título Principal en ancho completo -->
                            <h4 class="text-[16px] md:text-[17.5px] font-extrabold text-mac-dark tracking-tight leading-snug group-hover:text-mac-accent transition mb-2 w-full">
                                ${friendlyAction(a)}
                            </h4>

                            <!-- Explicación en palabras sencillas -->
                            <p class="text-[13px] text-gray-600 leading-relaxed mb-3 w-full">
                                <strong class="text-mac-dark font-semibold">¿Qué es esto?:</strong> ${a.plain}
                            </p>

                            <!-- Beneficio destacado en verde -->
                            ${a.benefit ? `
                            <div class="p-3 rounded-xl bg-emerald-50 text-emerald-950 border border-emerald-200/80 text-[12.5px] leading-relaxed mb-3 flex items-start gap-2.5 w-full">
                                <i class="fas fa-circle-check text-emerald-600 text-sm mt-0.5 shrink-0"></i>
                                <div><strong class="font-bold text-emerald-900">Para qué le sirve a usted:</strong> ${a.benefit}</div>
                            </div>` : ''}

                            <!-- Papeles útiles -->
                            ${a.docs && a.docs.length ? `
                            <div class="text-[12px] text-gray-500 flex flex-wrap items-center gap-1.5 w-full pt-1">
                                <i class="fas fa-folder-open text-mac-accent"></i>
                                <strong class="text-mac-dark/80">Papeles útiles:</strong> ${a.docs.join(' · ')}
                            </div>` : ''}
                        </button>`;
                    }).join('')}
                </div>
                <div class="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-slate-200/70">
                    <button type="button" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12.5px] font-bold border border-slate-300 transition" onclick="step(1)">
                        <i class="fas fa-arrow-left"></i> Volver al listado de situaciones
                    </button>
                    <p class="text-[11px] text-gray-400 text-right"><i class="fas fa-circle-info mr-1"></i>La estrategia legal exacta se confirma con un abogado de nuestro estudio.</p>
                </div>
            `;
            step(2);
        }

        function chooseAction(id){
            state.action = id;
            const p = D.find(x => x.id === id);
            const ev = E_LIST.find(x => x.id === state.event);
            $('deadline-result').innerHTML = `
                <!-- Barra de Contexto y Navegación Paso 3 -->
                <div class="bg-gradient-to-r from-slate-50 via-white to-slate-50 border border-slate-200/90 rounded-2xl p-4 md:p-5 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <span class="text-[10.5px] font-black uppercase tracking-wider text-slate-400">Paso 3 · Cómputo de Plazo</span>
                            ${ev ? `<span class="inline-flex items-center gap-1 text-[11px] font-bold text-mac-accent"><i class="fas fa-check-circle text-emerald-600"></i> ${ev.title}</span>` : ''}
                        </div>
                        <h3 class="font-black text-[16.5px] md:text-[18px] text-mac-dark leading-tight">${friendlyAction(p)}</h3>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <button type="button" class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-[12.5px] font-bold border border-slate-300 shadow-xs transition" onclick="step(2)">
                            <i class="fas fa-arrow-left"></i> Volver a acciones
                        </button>
                        <button type="button" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-[12px] font-semibold border border-slate-300 transition" onclick="resetDeadlineWizard()" title="Elegir otra situación">
                            <i class="fas fa-rotate-left"></i> Inicio
                        </button>
                    </div>
                </div>

                ${p.days ? `
                    <div class="max-w-md bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm mb-5">
                        <label class="tool-label text-mac-dark font-bold mb-2">${p.from || 'Fecha de inicio del hecho o notificación'}</label>
                        <input id="wizard-date" class="tool-input" type="date" value="${dateInput()}">
                        <button type="button" class="track-btn mt-4" onclick="calculateWizard()">
                            <i class="fas fa-hourglass-half"></i> Calcular mi plazo legal
                        </button>
                    </div>
                    <div id="wizard-output" class="mt-4"></div>
                ` : resultAdvice(p)}
            `;
            step(3);
            if (p.days) {
                setTimeout(calculateWizard, 50);
            }
        }
        function resultAdvice(p){
            return `
            <div class="deadline-result" style="border-color:#FCD34D;background:#FFFBEB">
                <!-- Fila Superior -->
                <div class="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-amber-200/60 w-full">
                    <span class="plazo-pill" style="background:#FEF3C7;color:#92400E"><i class="fas fa-circle-info mr-1"></i> Orientación Sin Plazo Fatal General</span>
                    ${p.law ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 text-slate-700 font-semibold text-[11.5px] border border-amber-200/80"><i class="fas fa-scale-balanced text-mac-accent text-xs"></i> ${p.law}</span>` : ''}
                </div>

                <h4 class="text-[17px] md:text-[18px] font-black text-mac-dark mt-1 mb-2">${friendlyAction(p)}</h4>
                <p class="text-[13px] text-mac-dark/85 leading-relaxed mb-3"><strong class="text-mac-dark font-semibold">¿Qué significa en palabras simples?:</strong> ${p.plain}</p>
                ${p.benefit ? `
                <div class="p-3.5 rounded-xl bg-emerald-50 text-emerald-950 border border-emerald-200/80 text-[12.5px] leading-relaxed mb-3 flex items-start gap-2.5">
                    <i class="fas fa-circle-check text-emerald-600 text-sm mt-0.5 shrink-0"></i>
                    <div><strong class="font-bold text-emerald-900">Para qué le sirve a usted:</strong> ${p.benefit}</div>
                </div>` : ''}
                ${guidance(p)}
                <div class="mt-5 pt-4 border-t border-amber-200/70 flex flex-col sm:flex-row gap-3">
                    <a class="btn-wa-final flex-1 text-[13.5px]" target="_blank" href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hola AeroLex, necesito orientación sobre '+p.name+'. Llegué desde la herramienta de ayuda de la página web.')}">
                        <i class="fab fa-whatsapp text-lg"></i> Hablar con un abogado sobre este caso
                    </a>
                </div>
            </div>`;
        }
        function guidance(p){
            return `
            <div class="grid md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-200/80">
                <div>
                    <b class="tool-label text-mac-dark font-bold mb-2 flex items-center gap-1.5"><i class="fas fa-list-check text-mac-accent"></i> Qué debe hacer ahora</b>
                    <div class="space-y-1.5 mt-2">
                        ${(p.do||[]).map(x=>`<div class="legal-check text-[12.5px] leading-relaxed"><i class="fas fa-circle-check text-emerald-600"></i>${x}</div>`).join('')}
                    </div>
                </div>
                <div>
                    <b class="tool-label text-mac-dark font-bold mb-2 flex items-center gap-1.5"><i class="fas fa-folder-open text-mac-accent"></i> Documentos útiles en casa</b>
                    <div class="space-y-1.5 mt-2">
                        ${(p.docs||[]).map(x=>`<div class="legal-check text-[12.5px] leading-relaxed"><i class="fas fa-file-lines text-mac-accent"></i>${x}</div>`).join('')}
                    </div>
                </div>
            </div>`;
        }
        function addBusinessDays(d,n){let x=new Date(d),count=0;while(count<n){x.setDate(x.getDate()+1);if(x.getDay()>0&&x.getDay()<6)count++;}return x;}
        function calculate(p,start){let v=new Date(start);if(p.kind==='weekdays')v=addBusinessDays(v,p.days);else if(p.kind==='calendar')v.setDate(v.getDate()+p.days);else if(p.kind==='months')v.setMonth(v.getMonth()+p.months);else if(p.kind==='years')v.setFullYear(v.getFullYear()+p.years);return v;}
        function calculateWizard(){const p=D.find(x=>x.id===state.action),start=$('wizard-date').value;if(!start)return;renderResult(p,start,'wizard-output');}
        function renderResult(p,start,target){
            const v=calculate(p,start),today=new Date();today.setHours(0,0,0,0);
            const remaining=v<today?0:Math.ceil((v-today)/86400000);
            const urgent=remaining&&remaining<=5;
            const status=v<today?'VENCIDO':urgent?'ATENCIÓN URGENTE':remaining<=15?'POR VENCER':'VIGENTE CON TIEMPO';
            const color=v<today?'#64748B':urgent?'#DC2626':remaining<=15?'#D97706':'#16A34A';
            state.last={p,start,v,remaining};
            const wa=encodeURIComponent(`Hola AeroLex: calculé el plazo de ${p.name}. Vence el ${text(v)} y quedan aproximadamente ${remaining} días. Necesito ayuda legal.`);
            $(target).innerHTML=`
                <div class="deadline-result fade-in" style="border-color:${color}">
                    <!-- Fila Superior -->
                    <div class="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-gray-100 w-full">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="plazo-pill" style="background:${color}18;color:${color}">
                                <i class="fas fa-${v<today?'circle-xmark':urgent?'triangle-exclamation':'circle-check'}"></i> ${status}
                            </span>
                            ${p.law ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11.5px] border border-slate-200/80"><i class="fas fa-scale-balanced text-mac-accent text-xs"></i> ${p.law}</span>` : ''}
                        </div>
                        <b class="text-[12px] text-gray-600 ml-auto"><i class="fas fa-calendar-day mr-1"></i> Fecha límite estimada: ${text(v)}</b>
                    </div>
                    <div class="flex items-end gap-3 my-3">
                        <strong class="result-number text-3xl md:text-4xl font-black" style="color:${color}">${remaining}</strong>
                        <span class="text-[13px] text-gray-500 pb-1 font-medium">días restantes aproximados</span>
                    </div>
                    <div class="deadline-bar mb-4">
                        <span style="width:${Math.min(100,Math.max(0,100-(remaining/(p.days||365*5))*100))}%;background:${color}"></span>
                    </div>
                    <h4 class="text-[16px] md:text-[17.5px] font-bold text-mac-dark leading-snug mb-2">${friendlyAction(p)}</h4>
                    <p class="text-[13px] text-gray-600 leading-relaxed mb-3"><strong class="text-mac-dark font-semibold">¿Qué significa?:</strong> ${p.plain}</p>
                    ${p.benefit ? `
                    <div class="p-3.5 rounded-xl bg-emerald-50 text-emerald-950 border border-emerald-200/80 text-[12.5px] leading-relaxed mb-3 flex items-start gap-2.5">
                        <i class="fas fa-circle-check text-emerald-600 text-sm mt-0.5 shrink-0"></i>
                        <div><strong class="font-bold text-emerald-900">Para qué le sirve a usted:</strong> ${p.benefit}</div>
                    </div>` : ''}
                    ${p.note?`<div class="mb-3 p-3.5 rounded-xl bg-amber-50 text-amber-900 text-[12px] border border-amber-200/80 leading-relaxed"><i class="fas fa-lightbulb text-amber-600 mr-1.5"></i>${p.note}</div>`:''}
                    ${guidance(p)}
                    <div class="res-actions mt-5 pt-4 border-t border-gray-100 flex flex-wrap gap-3">
                        <button type="button" class="res-btn flex-1 text-[13px] py-2.5" onclick="copyDeadline()"><i class="fas fa-copy"></i> Copiar informe</button>
                        <a class="res-btn res-btn-wa flex-1 text-[13px] py-2.5" target="_blank" href="https://wa.me/${WHATSAPP_NUMBER}?text=${wa}"><i class="fab fa-whatsapp text-base"></i> Hablar con abogado</a>
                    </div>
                </div>`;
            if (window.AeroLexHelp) window.AeroLexHelp.result($(target), 'plazo-' + p.id, p.name, 'Fecha inicial introducida: ' + start + '. Fecha estimada por la herramienta: ' + text(v) + '. Fundamento mostrado: ' + (p.law || 'Sin especificar') + '. El cálculo requiere revisión del cómputo legal.');
        }
        function copyDeadline(){if(!state.last)return;const x=state.last,n=`AEROLEX - CÁLCULO REFERENCIAL\nAcción: ${x.p.name}\nFundamento: ${x.p.law}\nInicio: ${text(new Date(x.start))}\nVencimiento: ${text(x.v)}\nEstado: ${x.remaining?'Vigente':'Vencido'}\nNo sustituye asesoría jurídica formal.`;navigator.clipboard.writeText(n);}
        function renderExpert(){const q=($('expert-search')?.value||'').toLowerCase(),items=D.filter(x=>(state.area==='Todas'||x.area===state.area)&&(`${x.name} ${x.law} ${x.area}`).toLowerCase().includes(q));$('expert-areas').innerHTML=['Todas',...new Set(D.map(x=>x.area))].map(a=>`<button class="tool-tab ${state.area===a?'active':''}" onclick="setExpertArea('${a}')">${a}</button>`).join('');$('expert-list').innerHTML=items.map(p=>`<div class="expert-row" onclick="expertOpen('${p.id}')"><div class="flex justify-between gap-3"><div><b class="text-[13px] text-mac-dark">${p.name}</b><div class="text-[11px] text-gray-500 mt-1">${p.law} · ${p.area}</div></div><span class="text-[10px] font-bold text-mac-accent">${p.days?p.days+' días':'Sin plazo fatal'}</span></div><div id="expert-${p.id}" class="hidden mt-3" onclick="event.stopPropagation()"></div></div>`).join('');}
        function expertOpen(id){const p=D.find(x=>x.id===id),box=$('expert-'+id);box.classList.toggle('hidden');if(!box.classList.contains('hidden'))box.innerHTML=p.days?`<input type="date" class="tool-input" value="${dateInput()}" onchange="renderResult(D.find(x=>x.id==='${id}'),this.value,'expert-output-${id}')"><div id="expert-output-${id}" class="mt-3"></div>`:resultAdvice(p);}
        window.setDeadlineMode=setMode;window.chooseEvent=chooseEvent;window.chooseAction=chooseAction;window.step=step;window.deadlineBack=deadlineBack;window.resetDeadlineWizard=resetDeadlineWizard;window.filterEventsCat=filterEventsCat;window.filterEventsList=filterEventsList;window.resetEventFilters=resetEventFilters;window.calculateWizard=calculateWizard;window.copyDeadline=copyDeadline;window.renderExpert=renderExpert;window.renderExpertDeadlines=renderExpert;window.setExpertArea=a=>{state.area=a;renderExpert();};window.expertOpen=expertOpen;renderEvents();setMode('client');
    })();

/* ── Block 4 ── */
(() => {
        const readableDate = value => value ? new Date(`${value}T00:00:00`).toLocaleDateString('es-CL', { weekday:'long', day:'numeric', month:'long', year:'numeric' }) : 'Seleccione una fecha';
        const enhanceDate = input => {
            if (!input || input.dataset.enhanced) return;
            input.dataset.enhanced = 'true';
            const wrap = document.createElement('div');
            wrap.className = 'date-assist';
            wrap.innerHTML = `<p><i class="fas fa-calendar-days mr-1 text-mac-accent"></i>Elija el día en que ocurrió o recibió la notificación. Si no está seguro, seleccione una fecha aproximada.</p><div class="date-quick"><button type="button" data-days="0">Hoy</button><button type="button" data-days="-1">Ayer</button><button type="button" data-days="-7">Hace una semana</button></div><span class="date-readable">${readableDate(input.value)}</span>`;
            input.parentNode.insertBefore(wrap, input.nextSibling);
            const display = wrap.querySelector('.date-readable');
            const setDate = days => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()+days); input.value = d.toISOString().slice(0,10); display.textContent = readableDate(input.value); input.dispatchEvent(new Event('change', { bubbles:true })); };
            wrap.querySelectorAll('button').forEach(button => button.addEventListener('click', () => setDate(Number(button.dataset.days))));
            input.addEventListener('change', () => { display.textContent = readableDate(input.value); });
        };
        const observer = new MutationObserver(() => enhanceDate(document.getElementById('wizard-date')));
        observer.observe(document.body, { childList:true, subtree:true });
        enhanceDate(document.getElementById('wizard-date'));
    })();

/* ── Block 5 ── */
(() => {
        window.toggleWindowMinimize = function(winId) {
            const win = document.getElementById(winId + '-window');
            if (!win) return;
            if (win.classList.contains('is-minimized')) {
                window.maximizeWindow(winId);
            } else {
                window.minimizeWindow(winId);
            }
        };

        window.maximizeWindow = function(winId) {
            const win = document.getElementById(winId + '-window');
            if (!win) return;
            win.classList.remove('is-minimized');

            const badge = document.getElementById('badge-' + winId);
            const badgeText = document.getElementById('badge-text-' + winId);
            if (badge && badgeText) {
                badge.className = 'inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 transition';
                badgeText.textContent = 'Activa';
                const icon = badge.querySelector('i');
                if (icon) icon.className = 'fas fa-circle text-[8px] text-emerald-500';
            }

            const btn = document.getElementById('btn-toggle-' + winId);
            const btnText = document.getElementById('text-toggle-' + winId);
            const btnIcon = document.getElementById('icon-toggle-' + winId);
            if (btn && btnText && btnIcon) {
                btn.className = 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-[12px] font-bold shadow-xs transition cursor-pointer';
                btnText.textContent = 'Minimizar';
                btnIcon.className = 'fas fa-window-minimize text-[11px]';
            }

            const winBtn = document.getElementById('win-btn-' + winId);
            if (winBtn) winBtn.className = 'fas fa-compress';
        };

        window.minimizeWindow = function(winId) {
            const win = document.getElementById(winId + '-window');
            if (!win) return;
            win.classList.add('is-minimized');

            const badge = document.getElementById('badge-' + winId);
            const badgeText = document.getElementById('badge-text-' + winId);
            if (badge && badgeText) {
                badge.className = 'inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-200/80 text-slate-700 transition';
                badgeText.textContent = 'Minimizada';
                const icon = badge.querySelector('i');
                if (icon) icon.className = 'fas fa-window-minimize text-[9px]';
            }

            const btn = document.getElementById('btn-toggle-' + winId);
            const btnText = document.getElementById('text-toggle-' + winId);
            const btnIcon = document.getElementById('icon-toggle-' + winId);
            if (btn && btnText && btnIcon) {
                btn.className = 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[12px] font-bold shadow-xs transition cursor-pointer';
                btnText.textContent = 'Maximizar';
                btnIcon.className = 'fas fa-window-maximize text-[11px]';
            }

            const winBtn = document.getElementById('win-btn-' + winId);
            if (winBtn) winBtn.className = 'fas fa-up-right-and-down-left-from-center';
        };

        function checkHashForWindow() {
            const hash = window.location.hash || '';
            if (hash === '#servicios' || hash.startsWith('#servicios')) {
                window.maximizeWindow('servicios');
            } else if (hash === '#herramientas' || hash.startsWith('#herramientas')) {
                window.maximizeWindow('herramientas');
            }
        }
        window.addEventListener('hashchange', checkHashForWindow);
        window.addEventListener('DOMContentLoaded', checkHashForWindow);

        document.addEventListener('click', function(e) {
            const a = e.target.closest('a');
            if (!a) return;
            const href = a.getAttribute('href') || '';
            if (href === '#servicios' || href.startsWith('#servicios')) {
                window.maximizeWindow('servicios');
            } else if (href === '#herramientas' || href.startsWith('#herramientas')) {
                window.maximizeWindow('herramientas');
            }
        });
    })();
