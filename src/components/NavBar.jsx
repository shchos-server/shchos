import s from "./NavBar.module.css";

export const NavBar = ({ children, locale = "uk" }) => {
  const en = locale === "en"
  const langPrefix = en ? "/en" : "/uk";

  return (
    <header className={s.header}>
      <a href={langPrefix}>
        <h2>щось</h2>
      </a>
      <nav>
        <ul>
          <li>
            <a href={langPrefix + "/rules"} className={s.link}>{en ? "Rules" : "Правила"}</a>
          </li>
          <li>
            <a href={langPrefix + "/report"} className={s.link}>{en ? "Feedback" : "Зв'язатися"}</a>
          </li>
          <li>
            <a href={langPrefix + "/sosem"} className={`${s.link} ${s.imageLink}`}>
              <img src="/sosemlogosmall.webp" alt="Sosem" height={20} />
            </a>
          </li>
        </ul>
      </nav>
      <div className={s.headerActions}>
        {children}
      </div>
    </header>
  );
};
