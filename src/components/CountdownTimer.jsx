import { useState, useEffect } from "react";

function CountdownTimer({ targetDate, targetTime }) {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const eventDateTime = new Date(`${targetDate}T${targetTime}:00`);
    const now = new Date();
    const diff = eventDateTime - now;

    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
    }

    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
      expired: false,
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, targetTime]);

  if (timeLeft.expired) {
    return <div className="countdown expired-countdown">Event has started!</div>;
  }

  return (
    <div className="countdown">
      <div className="countdown-unit">
        <span className="countdown-num">{String(timeLeft.days).padStart(2, "0")}</span>
        <span className="countdown-label">days</span>
      </div>
      <span className="countdown-sep">:</span>
      <div className="countdown-unit">
        <span className="countdown-num">{String(timeLeft.hours).padStart(2, "0")}</span>
        <span className="countdown-label">hrs</span>
      </div>
      <span className="countdown-sep">:</span>
      <div className="countdown-unit">
        <span className="countdown-num">{String(timeLeft.minutes).padStart(2, "0")}</span>
        <span className="countdown-label">min</span>
      </div>
      <span className="countdown-sep">:</span>
      <div className="countdown-unit">
        <span className="countdown-num">{String(timeLeft.seconds).padStart(2, "0")}</span>
        <span className="countdown-label">sec</span>
      </div>
    </div>
  );
}

export default CountdownTimer;
