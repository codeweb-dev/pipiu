export const themeKey = "pipiu-theme"

export function ThemeInit() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `try{var t=localStorage.getItem(${JSON.stringify(themeKey)});if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch{}`,
      }}
    />
  )
}
