import { createHashRouter, Navigate } from 'react-router-dom'
import { lazy } from 'react'
import { Layout } from '../components/common/Layout'
import { SubjectsPage } from '../pages/SubjectsPage'
import { CoursesPage } from '../pages/CoursesPage'
import { TopicsPage } from '../pages/TopicsPage'
import { AccessibilityPage } from '../pages/AccessibilityPage'
import { RouteError } from '../components/common/RouteError'

const ZenbakiOsoakDBH2Page = lazy(() => import('../pages/dbh2-zenbaki-osoak').then((module) => ({ default: module.ZenbakiOsoakPage })))
const ZatigarritasunaDBH2Page = lazy(() => import('../pages/dbh2-zatigarritasuna').then((module) => ({ default: module.ZatigarritasunaPage })))
const ZatikiakPrototypePage = lazy(() => import('../pages/dbh2-zatikiak-prototype').then((module) => ({ default: module.ZatikiakPrototypePage })))
const ProgressPage = lazy(() => import('../pages/ProgressPage').then((module) => ({ default: module.ProgressPage })))
const PrivacyPage = lazy(() => import('../pages/LegalPages').then((module) => ({ default: module.PrivacyPage })))
const CreditsPage = lazy(() => import('../pages/LegalPages').then((module) => ({ default: module.CreditsPage })))


const ZenbakiNaturalakDBH1Page = lazy(() => import('../pages/dbh1-zenbaki-naturalak-v2').then((module) => ({ default: module.ZenbakiNaturalakPage })))

const ZatigarritasunaDBH1Page = lazy(() => import('../pages/dbh1-zatigarritasuna-v2').then((module) => ({ default: module.ZatigarritasunaIntroPage })))

const HamartarrakDBH1Page = lazy(() => import('../pages/dbh1-hamartarrak-v2').then((module) => ({ default: module.HamartarrakIntroPage })))
const ProportzionaltasunaDBH1Page = lazy(() => import('../pages/dbh1-proportzionaltasuna-v2').then((module) => ({ default: module.ProportzionaltasunaIntroPage })))
const ProportzionaltasunaDBH2Page = lazy(() => import('../pages/dbh2-proportzionaltasuna-v2').then((module) => ({ default: module.ProportzionaltasunaDbh2IntroPage })))
const AntzekotasunaDBH4ApPage = lazy(() => import('../pages/dbh4-aplikatuak-antzekotasuna').then((module) => ({ default: module.AntzekotasunaDbh4ApIntroPage })))
const FuntzioakDBH4ApPage = lazy(() => import('../pages/dbh4-aplikatuak-funtzioak').then((module) => ({ default: module.FuntzioakDbh4ApIntroPage })))
const GrafikoaDBH4ApPage = lazy(() => import('../pages/dbh4-aplikatuak-grafikoa').then((module) => ({ default: module.GrafikoaDbh4ApIntroPage })))
const EstatistikaDBH4ApPage = lazy(() => import('../pages/dbh4-aplikatuak-estatistika').then((module) => ({ default: module.EstatistikaDbh4ApIntroPage })))
const PotentziakDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-potentziak').then((module) => ({ default: module.PotentziakDbh4AkIntroPage })))
const PolinomioakDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-polinomioak').then((module) => ({ default: module.PolinomioakDbh4AkIntroPage })))
const EkuazioakDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-ekuazioak').then((module) => ({ default: module.EkuazioakDbh4AkIntroPage })))
const SistemakDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-sistemak').then((module) => ({ default: module.SistemakDbh4AkIntroPage })))
const AreakDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-areak').then((module) => ({ default: module.AreakDbh4AkIntroPage })))
const TrigonometriaDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-trigonometria').then((module) => ({ default: module.TrigonometriaDbh4AkIntroPage })))
const BektoreakDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-bektoreak').then((module) => ({ default: module.BektoreakDbh4AkIntroPage })))
const FuntzioakDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-funtzioak').then((module) => ({ default: module.FuntzioakDbh4AkIntroPage })))
const EsponentzialakDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-esponentzialak').then((module) => ({ default: module.EsponentzialakDbh4AkIntroPage })))
const EstatistikaDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-estatistika').then((module) => ({ default: module.EstatistikaDbh4AkIntroPage })))
const KonbinatoriaDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-konbinatoria').then((module) => ({ default: module.KonbinatoriaDbh4AkIntroPage })))
const ProbabilitateaDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-probabilitatea').then((module) => ({ default: module.ProbabilitateaDbh4AkIntroPage })))
const ErrealakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-errealak').then((module) => ({ default: module.ErrealakBatx1zIntroPage })))
const ErrealakBatx1gPage = lazy(() => import('../pages/batx1-gizarte-errealak').then((module) => ({ default: module.ErrealakBatx1gIntroPage })))
const MerkataritzaBatx1gPage = lazy(() => import('../pages/batx1-gizarte-merkataritza').then((module) => ({ default: module.MerkataritzaBatx1gIntroPage })))
const AljebraBatx1gPage = lazy(() => import('../pages/batx1-gizarte-aljebra').then((module) => ({ default: module.AljebraBatx1gIntroPage })))
const SegidakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-segidak').then((module) => ({ default: module.SegidakBatx1zIntroPage })))
const EkuazioakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-ekuazioak').then((module) => ({ default: module.EkuazioakBatx1zIntroPage })))
const TriangeluakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-triangeluak').then((module) => ({ default: module.TriangeluakBatx1zIntroPage })))
const TrigonometriaBatx1zPage = lazy(() => import('../pages/batx1-zientziak-trigonometria').then((module) => ({ default: module.TrigonometriaBatx1zIntroPage })))
const BektoreakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-bektoreak').then((module) => ({ default: module.BektoreakBatx1zIntroPage })))
const GeometriaBatx1zPage = lazy(() => import('../pages/batx1-zientziak-geometria').then((module) => ({ default: module.GeometriaBatx1zIntroPage })))
const EsponentzialakBatx1gPage = lazy(() => import('../pages/batx1-gizarte-esponentzialak').then((module) => ({ default: module.EsponentzialakBatx1gIntroPage })))
const LimiteakBatx1gPage = lazy(() => import('../pages/batx1-gizarte-limiteak').then((module) => ({ default: module.LimiteakBatx1gIntroPage })))
const DeribatuakBatx1gPage = lazy(() => import('../pages/batx1-gizarte-deribatuak').then((module) => ({ default: module.DeribatuakBatx1gIntroPage })))
const FuntzioakBatx1gPage = lazy(() => import('../pages/batx1-gizarte-funtzioak').then((module) => ({ default: module.FuntzioakBatx1gIntroPage })))
const FuntzioakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-funtzioak').then((module) => ({ default: module.FuntzioakBatx1zIntroPage })))
const LimiteakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-limiteak').then((module) => ({ default: module.LimiteakBatx1zIntroPage })))
const DeribatuakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-deribatuak').then((module) => ({ default: module.DeribatuakBatx1zIntroPage })))
const SistemakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-sistemak').then((module) => ({ default: module.SistemakBatx1zIntroPage })))
const EstatistikaBatx1zPage = lazy(() => import('../pages/batx1-zientziak-estatistika').then((module) => ({ default: module.EstatistikaBatx1zIntroPage })))
const KonikakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-konikak').then((module) => ({ default: module.KonikakBatx1zIntroPage })))
const BidimentsionalaBatx1zPage = lazy(() => import('../pages/batx1-zientziak-bidimentsionala').then((module) => ({ default: module.BidimentsionalaBatx1zIntroPage })))
const EstatistikaBatx1gPage = lazy(() => import('../pages/batx1-gizarte-estatistika').then((module) => ({ default: module.EstatistikaBatx1gIntroPage })))
const BidimentsionalaBatx1gPage = lazy(() => import('../pages/batx1-gizarte-bidimentsionala').then((module) => ({ default: module.BidimentsionalaBatx1gIntroPage })))
const AplikazioakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-aplikazioak').then((module) => ({ default: module.AplikazioakBatx1zIntroPage })))
const IntegralakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-integralak').then((module) => ({ default: module.IntegralakBatx1zIntroPage })))
const MugagabeakBatx2zPage = lazy(() => import('../pages/batx2-zientziak-mugagabeak').then((module) => ({ default: module.MugagabeakBatx2zIntroPage })))
const MugatuaBatx2zPage = lazy(() => import('../pages/batx2-zientziak-mugatua').then((module) => ({ default: module.MugatuaBatx2zIntroPage })))
const KonplexuakBatx1zPage = lazy(() => import('../pages/batx1-zientziak-konplexuak').then((module) => ({ default: module.KonplexuakBatx1zIntroPage })))
const MatrizeakBatx2zPage = lazy(() => import('../pages/batx2-zientziak-matrizeak').then((module) => ({ default: module.MatrizeakBatx2zIntroPage })))
const MatrizeakBatx2gPage = lazy(() => import('../pages/batx2-gizarte-matrizeak').then((module) => ({ default: module.MatrizeakBatx2gIntroPage })))
const DeterminanteakBatx2gPage = lazy(() => import('../pages/batx2-gizarte-determinanteak').then((module) => ({ default: module.DeterminanteakBatx2gIntroPage })))
const SistemakBatx2gPage = lazy(() => import('../pages/batx2-gizarte-sistemak').then((module) => ({ default: module.SistemakBatx2gIntroPage })))
const ProgramazioaBatx2gPage = lazy(() => import('../pages/batx2-gizarte-programazioa').then((module) => ({ default: module.ProgramazioaBatx2gIntroPage })))
const DeterminanteakBatx2zPage = lazy(() => import('../pages/batx2-zientziak-determinanteak').then((module) => ({ default: module.DeterminanteakBatx2zIntroPage })))
const SistemakBatx2zPage = lazy(() => import('../pages/batx2-zientziak-sistemak').then((module) => ({ default: module.SistemakBatx2zIntroPage })))
const BektoreakBatx2zPage = lazy(() => import('../pages/batx2-zientziak-bektoreak').then((module) => ({ default: module.BektoreakBatx2zIntroPage })))
const PlanoakBatx2zPage = lazy(() => import('../pages/batx2-zientziak-planoak').then((module) => ({ default: module.PlanoakBatx2zIntroPage })))
const DistantziakBatx2zPage = lazy(() => import('../pages/batx2-zientziak-distantziak').then((module) => ({ default: module.DistantziakBatx2zIntroPage })))
const LimiteakBatx2zPage = lazy(() => import('../pages/batx2-zientziak-limiteak').then((module) => ({ default: module.LimiteakBatx2zIntroPage })))
const LimiteakBatx2gPage = lazy(() => import('../pages/batx2-gizarte-limiteak').then((module) => ({ default: module.LimiteakBatx2gIntroPage })))
const DeribatuakBatx2gPage = lazy(() => import('../pages/batx2-gizarte-deribatuak').then((module) => ({ default: module.DeribatuakBatx2gIntroPage })))
const AplikazioakBatx2gPage = lazy(() => import('../pages/batx2-gizarte-aplikazioak').then((module) => ({ default: module.AplikazioakBatx2gIntroPage })))
const AdierazpenaBatx2gPage = lazy(() => import('../pages/batx2-gizarte-adierazpena').then((module) => ({ default: module.AdierazpenaBatx2gIntroPage })))
const IntegralakBatx2gPage = lazy(() => import('../pages/batx2-gizarte-integralak').then((module) => ({ default: module.IntegralakBatx2gIntroPage })))
const DeribatuakBatx2zPage = lazy(() => import('../pages/batx2-zientziak-deribatuak').then((module) => ({ default: module.DeribatuakBatx2zIntroPage })))
const AplikazioakBatx2zPage = lazy(() => import('../pages/batx2-zientziak-aplikazioak').then((module) => ({ default: module.AplikazioakBatx2zIntroPage })))
const ProbabilitateaBatx2zPage = lazy(() => import('../pages/batx2-zientziak-probabilitatea').then((module) => ({ default: module.ProbabilitateaBatx2zIntroPage })))
const AdierazpenaBatx2zPage = lazy(() => import('../pages/batx2-zientziak-adierazpena').then((module) => ({ default: module.AdierazpenaBatx2zIntroPage })))
const ProbabilitateaBatx2gPage = lazy(() => import('../pages/batx2-gizarte-probabilitatea').then((module) => ({ default: module.ProbabilitateaBatx2gIntroPage })))
const BanaketakBatx2gPage = lazy(() => import('../pages/batx2-gizarte-banaketak').then((module) => ({ default: module.BanaketakBatx2gIntroPage })))
const LaginketaBatx2gPage = lazy(() => import('../pages/batx2-gizarte-laginketa').then((module) => ({ default: module.LaginketaBatx2gIntroPage })))
const InferentziaBatx2gPage = lazy(() => import('../pages/batx2-gizarte-inferentzia').then((module) => ({ default: module.InferentziaBatx2gIntroPage })))
const BanaketakBatx2zPage = lazy(() => import('../pages/batx2-zientziak-banaketak').then((module) => ({ default: module.BanaketakBatx2zIntroPage })))
const DiskretuakBatx1gPage = lazy(() => import('../pages/batx1-gizarte-diskretuak').then((module) => ({ default: module.DiskretuakBatx1gIntroPage })))
const NormalaBatx1gPage = lazy(() => import('../pages/batx1-gizarte-normala').then((module) => ({ default: module.NormalaBatx1gIntroPage })))
const PolinomikoakDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-polinomikoak').then((module) => ({ default: module.PolinomikoakDbh4AkIntroPage })))
const AreakDBH4ApPage = lazy(() => import('../pages/dbh4-aplikatuak-areak').then((module) => ({ default: module.AreakDbh4ApIntroPage })))
const EkuazioakDBH4ApPage = lazy(() => import('../pages/dbh4-aplikatuak-ekuazioak').then((module) => ({ default: module.EkuazioakDbh4ApIntroPage })))
const PolinomioakDBH4ApPage = lazy(() => import('../pages/dbh4-aplikatuak-polinomioak').then((module) => ({ default: module.PolinomioakDbh4ApIntroPage })))
const ProportzionaltasunaDBH4ApPage = lazy(() => import('../pages/dbh4-aplikatuak-proportzionaltasuna').then((module) => ({ default: module.ProportzionaltasunaDbh4ApIntroPage })))
const PitagorasDBH2Page = lazy(() => import('../pages/dbh2-pitagoras-v2').then((module) => ({ default: module.PitagorasIntroPage })))
const GorputzakDBH2Page = lazy(() => import('../pages/dbh2-gorputzak-v2').then((module) => ({ default: module.GorputzakIntroPage })))
const EstatistikaDBH2Page = lazy(() => import('../pages/dbh2-estatistika-v2').then((module) => ({ default: module.EstatistikaDBH2Page })))
const FigurakDBH1Page = lazy(() => import('../pages/dbh1-figurak-v2').then((module) => ({ default: module.FigurakIntroPage })))
const ZatikiakDBH1Page = lazy(() => import('../pages/dbh1-zatikiak-v2').then((module) => ({ default: module.ZatikiakIntroPage })))
const AljebraDBH1Page = lazy(() => import('../pages/dbh1-aljebra-v2').then((module) => ({ default: module.AljebraIntroPage })))
const GeometriaDBH1Page = lazy(() => import('../pages/dbh1-geometria-v2').then((module) => ({ default: module.GeometriaIntroPage })))
const EstatistikaDBH1Page = lazy(() => import('../pages/dbh1-estatistika-v2').then((module) => ({ default: module.EstatistikaIntroPage })))
const AljebraDBH2Page = lazy(() => import('../pages/dbh2-aljebra-v2').then((module) => ({ default: module.AljebraDBH2Page })))
const EkuazioakDBH2Page = lazy(() => import('../pages/dbh2-ekuazioak-v2').then((module) => ({ default: module.EkuazioakDBH2Page })))
const FuntzioakDBH2Page = lazy(() => import('../pages/dbh2-funtzioak-v2').then((module) => ({ default: module.FuntzioakDBH2Page })))
const ErrealakDBH4ApPage = lazy(() => import('../pages/dbh4-aplikatuak-errealak').then((module) => ({ default: module.ErrealakDBH4ApPage })))
const ArrazionalakDBH3Page = lazy(() => import('../pages/dbh3-arrazionalak').then((module) => ({ default: module.ArrazionalakDBH3Page })))
const BerreturakDBH3Page = lazy(() => import('../pages/dbh3-berreturak').then((module) => ({ default: module.BerreturakDBH3Page })))
const ProportzionaltasunaDBH3Page = lazy(() => import('../pages/dbh3-proportzionaltasuna').then((module) => ({ default: module.ProportzionaltasunaDBH3Page })))
const SegidakDBH3Page = lazy(() => import('../pages/dbh3-segidak').then((module) => ({ default: module.SegidakDBH3Page })))
const PolinomioakDBH3Page = lazy(() => import('../pages/dbh3-polinomioak').then((module) => ({ default: module.PolinomioakDBH3Page })))
const EkuazioakDBH3Page = lazy(() => import('../pages/dbh3-ekuazioak').then((module) => ({ default: module.EkuazioakDBH3Page })))
const GeometriaDBH3Page = lazy(() => import('../pages/dbh3-geometria').then((module) => ({ default: module.GeometriaDBH3Page })))
const MugimenduakDBH3Page = lazy(() => import('../pages/dbh3-mugimenduak').then((module) => ({ default: module.MugimenduakDBH3Page })))
const FuntzioakDBH3Page = lazy(() => import('../pages/dbh3-funtzioak').then((module) => ({ default: module.FuntzioakDBH3Page })))
const EstatistikaDBH3Page = lazy(() => import('../pages/dbh3-estatistika').then((module) => ({ default: module.EstatistikaDBH3Page })))
const ErrealakDBH4AkPage = lazy(() => import('../pages/dbh4-akademikoak-errealak').then((module) => ({ default: module.ErrealakDBH4AkPage })))
const ZenbakiOsoakDBH1Page = lazy(() => import('../pages/dbh1-zenbaki-osoak-v2').then((module) => ({ default: module.ZenbakiOsoakIntroPage })))






const NaturaCoursesPage = lazy(() => import('../pages/NaturaCoursesPage').then((module) => ({ default: module.NaturaCoursesPage })))
const NaturaTopicsPage = lazy(() => import('../pages/NaturaTopicsPage').then((module) => ({ default: module.NaturaTopicsPage })))
const NaturaBiosferaPage = lazy(() => import('../pages/natura-biosfera').then((module) => ({ default: module.NaturaBiosferaPage })))

export const router = createHashRouter([
    {
        path: '/',
        element: <Layout />,
        errorElement: <RouteError />,
        children: [
            {
                // Keeps the header and footer visible when a page fails or a URL does not exist
                errorElement: <RouteError />,
                children: [
                    {
                        index: true,
                        element: <SubjectsPage />,
                    },
                    {
                        path: 'matematika',
                        element: <CoursesPage />,
                    },
                    {
                        path: 'natura',
                        element: <NaturaCoursesPage />,
                    },
                    {
                        path: 'matematika/:courseId',
                        element: <TopicsPage />,
                    },
                    {
                        path: 'natura/:courseId',
                        element: <NaturaTopicsPage />,
                    },
                    {
                        path: 'natura/dbh1/biosfera',
                        element: <NaturaBiosferaPage />,
                    },
                    // Fracciones de 1º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh1/zatikiak/*',
                        element: <ZatikiakDBH1Page />,
                    },
                    // Álgebra de 1º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh1/algebra/*',
                        element: <AljebraDBH1Page />,
                    },
                    // Geometría de 1º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh1/geometria/*',
                        element: <GeometriaDBH1Page />,
                    },
                    // Números naturales de 1º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh1/zenbaki-naturalak/*',
                        element: <ZenbakiNaturalakDBH1Page />,
                    },
                    // Divisibilidad de 1º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh1/divisibilidad/*',
                        element: <ZatigarritasunaDBH1Page />,
                    },
                    // Números enteros de 1º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh1/numeros-enteros/*',
                        element: <ZenbakiOsoakDBH1Page />,
                    },
                    // Números decimales de 1º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh1/numeros-decimales/*',
                        element: <HamartarrakDBH1Page />,
                    },
                    // Proporcionalidad de 1º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh1/proporcionalidad/*',
                        element: <ProportzionaltasunaDBH1Page />,
                    },
                    // Proporcionalidad y porcentajes de 2º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh2/proporcionalidad/*',
                        element: <ProportzionaltasunaDBH2Page />,
                    },
                    // Teorema de Pitágoras de 2º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh2/teorema-pitagoras/*',
                        element: <PitagorasDBH2Page />,
                    },
                    // Cuerpos geométricos de 2º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh2/cuerpos-geometricos/*',
                        element: <GorputzakDBH2Page />,
                    },
                    // Estadística y probabilidad de 2º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh2/estadistica-probabilidad/*',
                        element: <EstatistikaDBH2Page />,
                    },
                    // Figuras planas de 1º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh1/figuras-planas/*',
                        element: <FigurakDBH1Page />,
                    },
                    // Estadística de 1º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh1/estadistica/*',
                        element: <EstatistikaDBH1Page />,
                    },

                    // Fracciones de 2º ESO: la unidad V2 gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh2/zatikiak/*',
                        element: <ZatikiakPrototypePage />,
                    },
                    // Números enteros de 2º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh2/numeros-enteros/*',
                        element: <ZenbakiOsoakDBH2Page />,
                    },
                    {
                        path: 'matematika/dbh2/divisibilidad/*',
                        element: <ZatigarritasunaDBH2Page />,
                    },
                    // Álgebra de 2º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh2/algebra/*',
                        element: <AljebraDBH2Page />,
                    },
                    // Ecuaciones de 2º ESO: unidad V2, gestiona sus propias secciones por URL
                    {
                        path: 'matematika/dbh2/ekuazioak/*',
                        element: <EkuazioakDBH2Page />,
                    },
                    // Funciones de 2.º ESO: teoría, práctica, laboratorio y juegos V2
                    {
                        path: 'matematika/dbh2/funciones/*',
                        element: <FuntzioakDBH2Page />,
                    },
                    // Números racionales de 3.º ESO: unidad V2
                    {
                        path: 'matematika/dbh3/numeros-racionales/*',
                        element: <ArrazionalakDBH3Page />,
                    },
                    // Potencias y raíces de 3.º ESO: unidad V2
                    {
                        path: 'matematika/dbh3/potencias-raices/*',
                        element: <BerreturakDBH3Page />,
                    },
                    // Proporcionalidad de 3.º ESO: unidad V2
                    {
                        path: 'matematika/dbh3/proporcionalidad/*',
                        element: <ProportzionaltasunaDBH3Page />,
                    },
                    // Sucesiones de 3.º ESO: unidad V2
                    {
                        path: 'matematika/dbh3/sucesiones/*',
                        element: <SegidakDBH3Page />,
                    },
                    // Polinomios de 3.º ESO: unidad V2
                    {
                        path: 'matematika/dbh3/polinomios/*',
                        element: <PolinomioakDBH3Page />,
                    },
                    // Ecuaciones y sistemas de 3.º ESO: unidad V2
                    {
                        path: 'matematika/dbh3/ecuaciones-sistemas/*',
                        element: <EkuazioakDBH3Page />,
                    },
                    // Geometría del plano de 3.º ESO: unidad V2
                    {
                        path: 'matematika/dbh3/geometria-plana/*',
                        element: <GeometriaDBH3Page />,
                    },
                    // Movimientos en el plano de 3.º ESO: unidad V2
                    {
                        path: 'matematika/dbh3/movimientos-plano/*',
                        element: <MugimenduakDBH3Page />,
                    },
                    // Funciones lineales de 3.º ESO: unidad V2
                    {
                        path: 'matematika/dbh3/funciones-lineales/*',
                        element: <FuntzioakDBH3Page />,
                    },
                    // Estadística y probabilidad de 3.º ESO: unidad V2
                    {
                        path: 'matematika/dbh3/estadistica-probabilidad/*',
                        element: <EstatistikaDBH3Page />,
                    },
                    // Números reales de 4.º ESO (matemáticas aplicadas): unidad V2
                    {
                        path: 'matematika/dbh4-aplikatuak/numeros-reales/*',
                        element: <ErrealakDBH4ApPage />,
                    },
                    // Proporcionalidad de 4.º ESO (matemáticas aplicadas): unidad V2
                    {
                        path: 'matematika/dbh4-aplikatuak/proporcionalidad/*',
                        element: <ProportzionaltasunaDBH4ApPage />,
                    },
                    // Polinomios de 4.º ESO (matemáticas aplicadas): unidad V2
                    {
                        path: 'matematika/dbh4-aplikatuak/polinomios/*',
                        element: <PolinomioakDBH4ApPage />,
                    },
                    // Ecuaciones y sistemas de 4.º ESO (matemáticas aplicadas): unidad V2
                    {
                        path: 'matematika/dbh4-aplikatuak/ecuaciones-sistemas/*',
                        element: <EkuazioakDBH4ApPage />,
                    },
                    // Perímetros, áreas y volúmenes de 4.º ESO (matemáticas aplicadas): unidad V2
                    {
                        path: 'matematika/dbh4-aplikatuak/areas-volumenes/*',
                        element: <AreakDBH4ApPage />,
                    },
                    // Semejanza de 4.º ESO (matemáticas aplicadas): unidad V2
                    {
                        path: 'matematika/dbh4-aplikatuak/semejanza/*',
                        element: <AntzekotasunaDBH4ApPage />,
                    },
                    // Funciones de 4.º ESO (matemáticas aplicadas): unidad V2
                    {
                        path: 'matematika/dbh4-aplikatuak/funciones/*',
                        element: <FuntzioakDBH4ApPage />,
                    },
                    // Gráfica de una función de 4.º ESO (matemáticas aplicadas): unidad V2
                    {
                        path: 'matematika/dbh4-aplikatuak/grafica-funcion/*',
                        element: <GrafikoaDBH4ApPage />,
                    },
                    // Estadística y probabilidad de 4.º ESO (matemáticas aplicadas): unidad V2
                    {
                        path: 'matematika/dbh4-aplikatuak/estadistica-probabilidad/*',
                        element: <EstatistikaDBH4ApPage />,
                    },
                    // Potencias, radicales y logaritmos de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/potencias-radicales/*',
                        element: <PotentziakDBH4AkPage />,
                    },
                    // Polinomios y fracciones algebraicas de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/polinomios-fracciones/*',
                        element: <PolinomioakDBH4AkPage />,
                    },
                    // Ecuaciones e inecuaciones de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/ecuaciones-inecuaciones/*',
                        element: <EkuazioakDBH4AkPage />,
                    },
                    // Sistemas de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/sistemas/*',
                        element: <SistemakDBH4AkPage />,
                    },
                    // Áreas, volúmenes y semejanza de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/areas-volumenes-semejanza/*',
                        element: <AreakDBH4AkPage />,
                    },
                    // Trigonometría de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/trigonometria/*',
                        element: <TrigonometriaDBH4AkPage />,
                    },
                    // Vectores y rectas de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/vectores-rectas/*',
                        element: <BektoreakDBH4AkPage />,
                    },
                    // Funciones de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/funciones/*',
                        element: <FuntzioakDBH4AkPage />,
                    },
                    // Funciones polinómicas y racionales de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/funciones-polinomicas-racionales/*',
                        element: <PolinomikoakDBH4AkPage />,
                    },
                    // Funciones exponenciales, logarítmicas y trigonométricas de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/funciones-exponenciales/*',
                        element: <EsponentzialakDBH4AkPage />,
                    },
                    // Estadística de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/estadistica/*',
                        element: <EstatistikaDBH4AkPage />,
                    },
                    // Combinatoria de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/combinatoria/*',
                        element: <KonbinatoriaDBH4AkPage />,
                    },
                    // Probabilidad de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/probabilidad/*',
                        element: <ProbabilitateaDBH4AkPage />,
                    },
                    // Números reales de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/numeros-reales/*',
                        element: <ErrealakBatx1zPage />,
                    },
                    // Números reales de 1.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx1-gizarte/numeros-reales/*',
                        element: <ErrealakBatx1gPage />,
                    },
                    // Aritmética mercantil de 1.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx1-gizarte/aritmetica-mercantil/*',
                        element: <MerkataritzaBatx1gPage />,
                    },
                    // Álgebra de 1.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx1-gizarte/algebra/*',
                        element: <AljebraBatx1gPage />,
                    },
                    // Sucesiones de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/sucesiones/*',
                        element: <SegidakBatx1zPage />,
                    },
                    // Ecuaciones e inecuaciones de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/ecuaciones-inecuaciones/*',
                        element: <EkuazioakBatx1zPage />,
                    },
                    // Resolución de triángulos de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/resolucion-triangulos/*',
                        element: <TriangeluakBatx1zPage />,
                    },
                    // Fórmulas y funciones trigonométricas de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/funciones-trigonometricas/*',
                        element: <TrigonometriaBatx1zPage />,
                    },
                    // Vectores de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/vectores/*',
                        element: <BektoreakBatx1zPage />,
                    },
                    // Geometría analítica de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/geometria-analitica/*',
                        element: <GeometriaBatx1zPage />,
                    },
                    // Funciones elementales de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/funciones/*',
                        element: <FuntzioakBatx1zPage />,
                    },
                    // Funciones elementales de 1.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx1-gizarte/funciones/*',
                        element: <FuntzioakBatx1gPage />,
                    },
                    // Funciones exponenciales y logarítmicas de 1.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx1-gizarte/funciones-exponenciales/*',
                        element: <EsponentzialakBatx1gPage />,
                    },
                    // Límites y continuidad de 1.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx1-gizarte/limites-continuidad/*',
                        element: <LimiteakBatx1gPage />,
                    },
                    // Derivadas y sus aplicaciones de 1.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx1-gizarte/derivadas/*',
                        element: <DeribatuakBatx1gPage />,
                    },
                    // Límites y continuidad de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/limites-continuidad/*',
                        element: <LimiteakBatx1zPage />,
                    },
                    // Derivadas de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/derivadas/*',
                        element: <DeribatuakBatx1zPage />,
                    },
                    // Sistemas de ecuaciones de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/sistemas/*',
                        element: <SistemakBatx1zPage />,
                    },
                    // Estadística unidimensional de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/estadistica/*',
                        element: <EstatistikaBatx1zPage />,
                    },
                    // Lugares geométricos y cónicas de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/conicas/*',
                        element: <KonikakBatx1zPage />,
                    },
                    // Estadística bidimensional de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/estadistica-bidimensional/*',
                        element: <BidimentsionalaBatx1zPage />,
                    },
                    // Estadística unidimensional de 1.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx1-gizarte/estadistica/*',
                        element: <EstatistikaBatx1gPage />,
                    },
                    // Estadística bidimensional de 1.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx1-gizarte/estadistica-bidimensional/*',
                        element: <BidimentsionalaBatx1gPage />,
                    },
                    // Aplicaciones de la derivada de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/aplicaciones-derivada/*',
                        element: <AplikazioakBatx1zPage />,
                    },
                    // Integrales de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/integrales/*',
                        element: <IntegralakBatx1zPage />,
                    },
                    // Integrales indefinidas de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/integrales-indefinidas/*',
                        element: <MugagabeakBatx2zPage />,
                    },
                    // Integral definida de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/integral-definida/*',
                        element: <MugatuaBatx2zPage />,
                    },
                    // Números complejos de 1.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx1-zientziak/numeros-complejos/*',
                        element: <KonplexuakBatx1zPage />,
                    },
                    // Matrices de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/matrices/*',
                        element: <MatrizeakBatx2gPage />,
                    },
                    // Determinantes de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/determinantes/*',
                        element: <DeterminanteakBatx2gPage />,
                    },
                    // Sistemas de ecuaciones de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/sistemas/*',
                        element: <SistemakBatx2gPage />,
                    },
                    // Programación lineal de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/programacion-lineal/*',
                        element: <ProgramazioaBatx2gPage />,
                    },
                    // Matrices de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/matrices/*',
                        element: <MatrizeakBatx2zPage />,
                    },
                    // Determinantes de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/determinantes/*',
                        element: <DeterminanteakBatx2zPage />,
                    },
                    // Sistemas de ecuaciones de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/sistemas/*',
                        element: <SistemakBatx2zPage />,
                    },
                    // Vectores en el espacio de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/vectores-espacio/*',
                        element: <BektoreakBatx2zPage />,
                    },
                    // Rectas y planos en el espacio de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/rectas-planos/*',
                        element: <PlanoakBatx2zPage />,
                    },
                    // Ángulos y distancias de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/angulos-distancias/*',
                        element: <DistantziakBatx2zPage />,
                    },
                    // Límites y continuidad de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/limites-continuidad/*',
                        element: <LimiteakBatx2zPage />,
                    },
                    // Límites y continuidad de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/limites-continuidad/*',
                        element: <LimiteakBatx2gPage />,
                    },
                    // Derivadas de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/derivadas/*',
                        element: <DeribatuakBatx2gPage />,
                    },
                    // Aplicaciones de la derivada de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/aplicaciones-derivada/*',
                        element: <AplikazioakBatx2gPage />,
                    },
                    // Representación de funciones de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/representacion-funciones/*',
                        element: <AdierazpenaBatx2gPage />,
                    },
                    // Integrales de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/integrales/*',
                        element: <IntegralakBatx2gPage />,
                    },
                    // Derivadas de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/derivadas/*',
                        element: <DeribatuakBatx2zPage />,
                    },
                    // Aplicaciones de la derivada de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/aplicaciones-derivada/*',
                        element: <AplikazioakBatx2zPage />,
                    },
                    // Probabilidad de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/probabilidad/*',
                        element: <ProbabilitateaBatx2zPage />,
                    },
                    // Representación de funciones de 2.º Bachillerato (Ciencias): unidad V2
                    {
                        path: 'matematika/batx2-zientziak/representacion-funciones/*',
                        element: <AdierazpenaBatx2zPage />,
                    },
                    {
                        path: 'matematika/batx2-zientziak/binomial-normal/*',
                        element: <BanaketakBatx2zPage />,
                    },
                    // Probabilidad de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/probabilidad/*',
                        element: <ProbabilitateaBatx2gPage />,
                    },
                    // Distribuciones binomial y normal de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/binomial-normal/*',
                        element: <BanaketakBatx2gPage />,
                    },
                    // Muestreo de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/muestreo/*',
                        element: <LaginketaBatx2gPage />,
                    },
                    // Inferencia estadística de 2.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx2-gizarte/inferencia/*',
                        element: <InferentziaBatx2gPage />,
                    },
                    // Distribuciones discretas de 1.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx1-gizarte/distribuciones-discretas/*',
                        element: <DiskretuakBatx1gPage />,
                    },
                    // Distribución normal de 1.º Bachillerato (Ciencias Sociales): unidad V2
                    {
                        path: 'matematika/batx1-gizarte/distribucion-normal/*',
                        element: <NormalaBatx1gPage />,
                    },
                    // Números reales y porcentajes de 4.º ESO (matemáticas académicas): unidad V2
                    {
                        path: 'matematika/dbh4-akademikoak/numeros-reales/*',
                        element: <ErrealakDBH4AkPage />,
                    },
                    {
                        path: 'prototipo/ekuazioak-v2',
                        element: <Navigate to="/matematika/dbh2/ekuazioak" replace />,
                    },
                    {
                        path: 'prototipo/zatikiak-v2',
                        element: <Navigate to="/matematika/dbh2/zatikiak" replace />,
                    },
                    // Rutas legacy para compatibilidad
                    {
                        path: 'laboratorio',
                        element: <Navigate to="/matematika/dbh2/zatikiak/laboratorio" replace />,
                    },
                    {
                        path: 'retos',
                        element: <Navigate to="/matematika/dbh2/zatikiak/retos" replace />,
                    },
                    {
                        path: 'accesibilidad',
                        element: <AccessibilityPage />,
                    },
                    // Without a code to give one away; with it, to bring the progress of another device
                    {
                        path: 'progreso/:code?',
                        element: <ProgressPage />,
                    },
                    {
                        path: 'privacidad',
                        element: <PrivacyPage />,
                    },
                    {
                        path: 'creditos',
                        element: <CreditsPage />,
                    },
                    {
                        path: 'teoria',
                        element: <Navigate to="/matematika/dbh2/zatikiak/teoria" replace />,
                    },
                    {
                        path: '*',
                        loader: () => {
                            throw new Response('Not Found', { status: 404 })
                        },
                    },
                ],
            },
        ],
    },
])
