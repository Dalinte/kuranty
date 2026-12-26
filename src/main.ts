import { Stage } from './scene/stage.ts'

// Точка входа. Координатор игры заменяет её своей сборкой: загрузка, меню, забег.
new Stage(document.querySelector<HTMLCanvasElement>('#scene')!)
