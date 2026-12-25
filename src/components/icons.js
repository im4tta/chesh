const icon = (children, fill = "none") =>
  function Icon() {
    return (
      <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    );
  };

export const Shelf = icon(<path d="M4 4h4v16H4zM8 6h4v14H8zM13 6.6l3.8-1 3.6 13.8-3.8 1z" />);
export const Next = icon(<path d="M9 5l7 7-7 7" />);
export const Back = icon(<path d="M15 5l-7 7 7 7" />);
export const Play = icon(<path d="M7 4.5v15l12-7.5z" />, "currentColor");
export const Pause = icon(<path d="M8 5v14M16 5v14" strokeWidth="4.5" />);
export const Speaker = icon(<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11" />);
export const Cards = icon(<path d="M4 8.2l9.5-2.6 3.3 12.2-9.5 2.6zM15.5 5.5H20v12.6h-1.4" />);
export const Eye = icon(<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.6" fill="currentColor" /></>);
export const Check = icon(<path d="M4.5 12.5l5 5 10-11" strokeWidth="3.4" />);
export const Again = icon(<path d="M19.5 12a7.5 7.5 0 11-2.4-5.5M19.5 3v4.5H15" />);
export const Heart = icon(<path d="M12 20S3.5 15 3.5 9.2A4.4 4.4 0 0112 7.5a4.4 4.4 0 018.5 1.7C20.5 15 12 20 12 20z" />);
export const HeartFull = icon(<path d="M12 20S3.5 15 3.5 9.200A4.4 4.4 0 0112 7.500a4.4 4.4 0 018.5 1.700C20.5 15 12 20 12 20z" />, "currentColor");
export const Moon = icon(<path d="M19.5 14.500A8 8 0 019.5 4.500a8 8 0 1010 10z" />, "currentColor");
export const Sun = icon(<><circle cx="12" cy="12" r="4" fill="currentColor" /><path d="M12 2.500v2M12 19.500v2M2.5 12h2M19.5 12h2M5.3 5.300l1.4 1.400M17.3 17.300l1.4 1.400M5.3 18.700l1.4-1.400M17.3 6.700l1.4-1.4" /></>);
export const Picture = icon(<><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M4 16.500l5-5 4 4 2.5-2.5 4.5 4.5" /></>);
export const Star = icon(<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.5 1.2 6.400L12 17.300l-5.7 3.1 1.2-6.400L2.8 9.500l6.4-.8z" strokeWidth="1.8" />, "currentColor");
