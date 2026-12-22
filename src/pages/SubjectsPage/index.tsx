import { useTranslation } from 'react-i18next'
import { ContinueLearning } from '../../components/common/ContinueLearning'
import { SubjectCard } from '../../components/common/SubjectCard'
import { TopicSearch } from '../../components/common/TopicSearch'
import './SubjectsPage.css'

export function SubjectsPage() {
    const { t } = useTranslation()

    return (
        <div className="subjects-page">
            <div className="container">
                <header className="subjects-header">
                    <h1>{t('subjects.title')}</h1>
                    <p className="subjects-subtitle">{t('subjects.subtitle')}</p>
                </header>

                <ContinueLearning />
                <TopicSearch />

                <div className="subjects-grid">
                    <SubjectCard
                        to="/matematika"
                        icon="Σ"
                        title={t('subjects.math.title')}
                        description={t('subjects.math.description')}
                        color="#2f6fdb"
                    />
                    <SubjectCard
                        to="/natura"
                        icon="🌿"
                        title={t('subjects.natura.title')}
                        description={t('subjects.natura.description')}
                        color="#267b53"
                    />
                </div>

                <section className="subjects-info glass">
                    <h2>{t('subjects.about.title')}</h2>
                    <p>{t('subjects.about.text')}</p>
                </section>
            </div>
        </div>
    )
}
