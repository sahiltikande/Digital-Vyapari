import { Badge, IconChip, LogoMark, PageHeader, ProfilePhoto } from '../components/UI';
import { ABOUT_FEATURES, BUILT_WITH, TEAM_MEMBERS } from '../utils/constants';

export default function AboutUs() {
  return (
    <div className="page">
      <PageHeader
        title="About Digital Vyapari"
        subtitle="Connecting farmers and shopkeepers through technology."
      />

      <div className="stack-28">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
            <LogoMark size={64} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, minWidth: 240 }}>
              <h2 className="h1">Digital Vyapari</h2>
              <p className="subtitle">व्यापारी का डिजिटल साथी</p>
              <p className="body" style={{ maxWidth: 760, lineHeight: 1.55 }}>
                Digital Vyapari bridges the gap between farmers, vyaparis and local shopkeepers. It
                brings transparent pricing, real-time inventory and simple billing to small
                agri-businesses, so less time goes into paperwork and more into trade.
              </p>
            </div>
          </div>
        </div>

        <section className="stack-16">
          <h2 className="h2">What you can do</h2>
          <div className="grid-3">
            {ABOUT_FEATURES.map((f) => (
              <div key={f.title} className="card">
                <IconChip icon={f.icon} tone={f.tone} size={40} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <h3 className="h3">{f.title}</h3>
                  <p className="caption" style={{ lineHeight: 1.45 }}>
                    {f.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="stack-16">
          <h2 className="h2">The team</h2>
          <div className="team-row">
            {TEAM_MEMBERS.map((member) => (
              <div key={member.name} className="card team-card">
                <ProfilePhoto src={member.photo} alt={member.name} size={72} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span className="row-title">{member.name}</span>
                  <span className="caption">{member.role}</span>
                </div>
                {member.tag && <Badge tone="success">{member.tag}</Badge>}
              </div>
            ))}
          </div>
        </section>

        <section className="stack-16">
          <h2 className="h2">Built with</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {BUILT_WITH.map((tech) => (
              <Badge key={tech} tone="neutral">
                {tech}
              </Badge>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
