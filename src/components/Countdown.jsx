import { useEffect, useState } from "react";
import s from "./Countdown.module.css";

export const Countdown = ({ locale }) => {
  const uk = locale === "uk";
  const tu = {
    days: uk ? "Днів" : "Days",
    hours: uk ? "Годин" : "Hours",
    mins: uk ? "Хвилин" : "Mins",
    secs: uk ? "Секунд" : "Secs",
  };
  const label = uk ? "ДО ПОЧАТКУ СЕРВЕРА" : "TO THE START OF THE SERVER";
  const timerTo = uk ? "Таймер до " : "Countdown until ";
  const timerDone = uk ? "СЕРВЕР АКТИВНИЙ ПРЯМО ЗАРАЗ!" : "IT'S ON RIGHT NOW";

  const target = new Date("2026-12-19T16:00:00+00:00").getTime();

  const calculateTime = () => {
    const diff = Math.max(0, target - Date.now());

    const pad = (num) => String(num).padStart(2, "0");

    return {
      days: pad(Math.floor(diff / 86400000)),
      hours: pad(Math.floor(diff / 3600000) % 24),
      mins: pad(Math.floor(diff / 60000) % 60),
      secs: pad(Math.floor(diff / 1000) % 60),
    };
  };

  const [time, setTime] = useState(null);

  useEffect(() => {
    setTime(calculateTime())

    const interval = setInterval(() => {
      setTime(calculateTime());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!time) return null;

  const { days, hours, mins, secs } = time;

  const finished =
    days === "00" && hours === "00" && mins === "00" && secs === "00";

  if (finished) return <h2 className={s.title}>{timerDone}</h2>;

  return (
    <div>
      <h2 className={s.title}>{label}</h2>
      <div className={s.countdown}>
        <div className={s.unit}>
          <span className={s.time}>{days}</span>
          <span>{tu.days}</span>
        </div>
        <div className={s.unit}>
          <span className={s.time}>{hours}</span>
          <span>{tu.hours}</span>
        </div>
        <div className={s.unit}>
          <span className={s.time}>{mins}</span>
          <span>{tu.mins}</span>
        </div>
        <div className={s.unit}>
          <span className={s.time}>{secs}</span>
          <span>{tu.secs}</span>
        </div>
      </div>
      <p className={s.target}>
        {timerTo}
        {new Date(target).toLocaleDateString("en-GB", {
          timeZone: "UTC",
        })}
      </p>
    </div>
  );
};
