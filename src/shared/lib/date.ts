// 날짜는 한국 시간으로 보인다
const FORMAT = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric' });
const PARTS = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });

export const formatDate = (date: Date) => FORMAT.format(date);
/** <time datetime>에 쓰는 YYYY-MM-DD */
export const isoDate = (date: Date) => PARTS.format(date);
