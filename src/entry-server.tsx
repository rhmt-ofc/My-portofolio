import { renderToString } from 'react-dom/server';
import RootRouter from './RootRouter';
export function render(pathname = '/') { return renderToString(<RootRouter initialPath={pathname}/>); }
