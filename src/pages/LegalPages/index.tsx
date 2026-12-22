import { useTranslation } from 'react-i18next'
import './LegalPages.css'

type LegalLanguage = 'eu' | 'es' | 'en' | 'ar'

interface LegalSection {
    title: string
    paragraphs: string[]
}

interface LegalCopy {
    eyebrow: string
    title: string
    description: string
    sections: LegalSection[]
}

const privacyCopy: Record<LegalLanguage, LegalCopy> = {
    eu: {
        eyebrow: 'Pribatutasuna',
        title: 'Pribatutasun-oharra',
        description: 'Matellak ikasteko behar den gutxieneko informazioa soilik erabiltzen du.',
        sections: [
            {
                title: 'Gailuan gordetako datuak',
                paragraphs: ['Hautatutako hizkuntza, jarduera batzuen aurrerapena eta bisitatutako azken ikasgaiak nabigatzailearen biltegiratze lokalean gordetzen dira. Informazio hori erabiltzailearen gailuan geratzen da eta nabigatzailearen ezarpenetatik ezaba daiteke. Zure aurrerapena beste gailu batera eraman nahi baduzu, kode bat sor dezakezu: egindako jardueren zerrenda baino ez du, eta zuk zeuk eramaten duzu, gure zerbitzaritik pasatu gabe.']
            },
            {
                title: 'Kontuak eta datu pertsonalak',
                paragraphs: ['Webguneak ez du erabiltzaile-konturik sortzen eta ez du izenik, helbide elektronikorik edo ariketen erantzunik zerbitzari propio batera bidaltzen.']
            },
            {
                title: 'YouTubeko bideoak',
                paragraphs: ['Ikasgai batzuek YouTubeko bideo bat dute. Bideoa sakatu arte, webguneak ez dio ezer eskatzen YouTuberi. Sakatzean, YouTubek (Google) zure gailuaren datu teknikoak jaso ditzake, bere pribatutasun-politikaren arabera.']
            },
            {
                title: 'Ostatatze teknikoa',
                paragraphs: ['Webgunea ostatatzen duen hornitzaileak sarbideari buruzko datu tekniko arruntak prozesa ditzake segurtasuna eta zerbitzuaren funtzionamendua bermatzeko, bere pribatutasun-politikaren arabera.']
            }
        ]
    },
    es: {
        eyebrow: 'Privacidad',
        title: 'Aviso de privacidad',
        description: 'Matella utiliza únicamente la información mínima necesaria para facilitar el aprendizaje.',
        sections: [
            {
                title: 'Datos guardados en el dispositivo',
                paragraphs: ['El idioma seleccionado, el progreso de algunas actividades y las últimas lecciones visitadas se guardan en el almacenamiento local del navegador. Esta información permanece en el dispositivo y puede eliminarse desde la configuración del navegador. Si quieres llevar tu progreso a otro dispositivo, puedes crear un código: contiene solo la lista de actividades hechas y lo llevas tú, sin pasar por ningún servidor nuestro.']
            },
            {
                title: 'Cuentas y datos personales',
                paragraphs: ['La web no crea cuentas de usuario ni envía nombres, direcciones de correo o respuestas de los ejercicios a un servidor propio.']
            },
            {
                title: 'Vídeos de YouTube',
                paragraphs: ['Algunas lecciones tienen un vídeo de YouTube. Hasta que lo pulsas, la web no pide nada a YouTube. Al pulsarlo, YouTube (Google) puede recibir datos técnicos de tu dispositivo, de acuerdo con su propia política de privacidad.']
            },
            {
                title: 'Alojamiento técnico',
                paragraphs: ['El proveedor que aloja la web puede procesar los datos técnicos de acceso habituales para mantener la seguridad y el funcionamiento del servicio, de acuerdo con su propia política de privacidad.']
            }
        ]
    },
    en: {
        eyebrow: 'Privacy',
        title: 'Privacy notice',
        description: 'Matella uses only the minimum information needed to support learning.',
        sections: [
            {
                title: 'Data saved on your device',
                paragraphs: ['The language you choose, the progress of some activities and the last lessons you visited are saved in the local storage of the browser. This information stays on your device and can be deleted from the browser settings. If you want to take your progress to another device, you can create a code: it contains only the list of activities done and you carry it yourself, without going through any server of ours.']
            },
            {
                title: 'Accounts and personal data',
                paragraphs: ['The website does not create user accounts and does not send names, email addresses or exercise answers to a server of its own.']
            },
            {
                title: 'YouTube videos',
                paragraphs: ['Some lessons have a YouTube video. Until you press it, the website asks YouTube for nothing. When you press it, YouTube (Google) may receive technical data about your device, in line with its own privacy policy.']
            },
            {
                title: 'Technical hosting',
                paragraphs: ['The provider that hosts the website may process the usual technical access data to keep the service secure and working, in line with its own privacy policy.']
            }
        ]
    },
    ar: {
        eyebrow: 'الخصوصية',
        title: 'إشعار الخصوصية',
        description: 'تستخدم Matella الحد الأدنى من المعلومات اللازمة لدعم التعلّم.',
        sections: [
            {
                title: 'البيانات المحفوظة على الجهاز',
                paragraphs: ['تُحفظ اللغة المختارة وتقدّم بعض الأنشطة وآخر الدروس التي زرتها في التخزين المحلي للمتصفح. تبقى هذه المعلومات على جهاز المستخدم ويمكن حذفها من إعدادات المتصفح. إذا أردت نقل تقدّمك إلى جهاز آخر يمكنك إنشاء رمز: لا يحتوي إلا على قائمة الأنشطة المنجزة، وتنقله بنفسك دون أن يمرّ عبر أي خادم لنا.']
            },
            {
                title: 'الحسابات والبيانات الشخصية',
                paragraphs: ['لا ينشئ الموقع حسابات للمستخدمين ولا يرسل الأسماء أو عناوين البريد الإلكتروني أو إجابات التمارين إلى خادم خاص به.']
            },
            {
                title: 'فيديوهات YouTube',
                paragraphs: ['في بعض الدروس فيديو من YouTube. لا يطلب الموقع أي شيء من YouTube قبل أن تضغط على الفيديو. وعند الضغط عليه قد يتلقى YouTube ‏(Google) بيانات تقنية عن جهازك، وفقاً لسياسة الخصوصية الخاصة به.']
            },
            {
                title: 'الاستضافة التقنية',
                paragraphs: ['قد يعالج مزوّد استضافة الموقع بيانات الوصول التقنية المعتادة للحفاظ على أمان الخدمة وتشغيلها، وفقاً لسياسة الخصوصية الخاصة به.']
            }
        ]
    }
}

const creditsCopy: Record<LegalLanguage, LegalCopy> = {
    eu: {
        eyebrow: 'Kredituak',
        title: 'Proiektuaren kredituak',
        description: 'Matella matematika modu argi, praktiko eta eskuragarrian ikasteko hezkuntza-proiektua da.',
        sections: [
            {
                title: 'Edukia eta diseinua',
                paragraphs: ['Unitate didaktikoak, azalpenak, ariketak eta jarduera interaktiboak Matella proiekturako prestatu dira.']
            },
            {
                title: 'Erabilitako teknologia',
                paragraphs: ['Webgunea React, TypeScript, i18next eta KaTeX erabiliz eraiki da. Ikono eta animazio osagarriek Lucide eta canvas-confetti erabiltzen dituzte. Letra-tipoak (Fraunces, Atkinson Hyperlegible eta Noto Sans Arabic, besteak beste) SIL Open Font License lizentziapean daude.']
            },
            {
                title: 'Hezkuntza-helburua',
                paragraphs: ['Materiala ikasgelan eta ikaskuntza autonomoan erabiltzeko pentsatuta dago, azalpen teorikoa, esperimentazioa eta berehalako egiaztapena uztartuz.']
            }
        ]
    },
    es: {
        eyebrow: 'Créditos',
        title: 'Créditos del proyecto',
        description: 'Matella es un proyecto educativo para aprender matemáticas de forma clara, práctica y accesible.',
        sections: [
            {
                title: 'Contenido y diseño',
                paragraphs: ['Las unidades didácticas, explicaciones, ejercicios y actividades interactivas se han preparado específicamente para el proyecto Matella.']
            },
            {
                title: 'Tecnología utilizada',
                paragraphs: ['La web está construida con React, TypeScript, i18next y KaTeX. Los iconos y animaciones complementarias utilizan Lucide y canvas-confetti. Los tipos de letra (Fraunces, Atkinson Hyperlegible y Noto Sans Arabic, entre otros) tienen la licencia SIL Open Font License.']
            },
            {
                title: 'Finalidad educativa',
                paragraphs: ['El material está pensado para su uso en el aula y en el aprendizaje autónomo, combinando explicación teórica, experimentación y comprobación inmediata.']
            }
        ]
    },
    en: {
        eyebrow: 'Credits',
        title: 'Project credits',
        description: 'Matella is an educational project for learning mathematics in a clear, practical and accessible way.',
        sections: [
            {
                title: 'Content and design',
                paragraphs: ['The teaching units, explanations, exercises and interactive activities have been prepared specifically for the Matella project.']
            },
            {
                title: 'Technology used',
                paragraphs: ['The website is built with React, TypeScript, i18next and KaTeX. The icons and additional animations use Lucide and canvas-confetti. The typefaces (Fraunces, Atkinson Hyperlegible and Noto Sans Arabic, among others) are under the SIL Open Font License.']
            },
            {
                title: 'Educational purpose',
                paragraphs: ['The material is designed for use in the classroom and for independent learning, combining theory, experimentation and immediate checking.']
            }
        ]
    },
    ar: {
        eyebrow: 'الاعتمادات',
        title: 'اعتمادات المشروع',
        description: 'Matella مشروع تعليمي لتعلّم الرياضيات بطريقة واضحة وعملية وسهلة الوصول.',
        sections: [
            {
                title: 'المحتوى والتصميم',
                paragraphs: ['أُعدّت الوحدات التعليمية والشروحات والتمارين والأنشطة التفاعلية خصيصاً لمشروع Matella.']
            },
            {
                title: 'التقنيات المستخدمة',
                paragraphs: ['بُني الموقع باستخدام React وTypeScript وi18next وKaTeX، مع استخدام Lucide وcanvas-confetti للأيقونات والحركات المساندة. أما الخطوط (Fraunces وAtkinson Hyperlegible وNoto Sans Arabic وغيرها) فهي برخصة SIL Open Font License.']
            },
            {
                title: 'الهدف التعليمي',
                paragraphs: ['صُممت المواد للاستخدام في الصف والتعلّم الذاتي، مع الجمع بين الشرح النظري والتجريب والتحقق الفوري.']
            }
        ]
    }
}

function normalizeLanguage(language: string): LegalLanguage {
    if (language.startsWith('ar')) return 'ar'
    if (language.startsWith('es')) return 'es'
    if (language.startsWith('en')) return 'en'
    return 'eu'
}

function LegalPage({ copy }: { copy: Record<LegalLanguage, LegalCopy> }) {
    const { i18n } = useTranslation()
    const content = copy[normalizeLanguage(i18n.language)]

    return (
        <div className="legal-page">
            <div className="container legal-page-shell">
                <header className="legal-page-header">
                    <span>{content.eyebrow}</span>
                    <h1>{content.title}</h1>
                    <p>{content.description}</p>
                </header>

                <div className="legal-page-sections">
                    {content.sections.map((section) => (
                        <section className="legal-page-card glass" key={section.title}>
                            <h2>{section.title}</h2>
                            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                        </section>
                    ))}
                </div>
            </div>
        </div>
    )
}

export function PrivacyPage() {
    return <LegalPage copy={privacyCopy} />
}

export function CreditsPage() {
    return <LegalPage copy={creditsCopy} />
}
