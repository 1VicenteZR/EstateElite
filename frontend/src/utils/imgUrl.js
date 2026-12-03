const BASE = import.meta.env.VITE_UPLOADS_URL || '/uploads';

const imgUrl = (url) => (url ? `${BASE}/${url}` : null);

export default imgUrl;
