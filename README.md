# bizinfo_bot

## 🛡️ 최초 진입 시 에디터 자동 시작 허용 방법

에디터 보안 기능에 의해 최초 1회는 자동 실행을 승인해 주셔야 이 통합 동기화 프롬프트 창이 자동으로 기동됩니다. 만약 에디터를 켰을 때 자동으로 선택창이 뜨지 않는다면 아래와 같이 셋업해 주십시오:

1. 에디터 내부에서 단축키 **Ctrl + Shift + P**를 눌러 검색창을 엽니다.
2. 한글로 `자동 작업` (또는 영문으로 `Automatic Tasks`)을 입력해 검색합니다.
3. 목록에서 **[폴더 내 자동 작업 관리] (Manage Automatic Tasks in Folder)**를 찾아 선택합니다.
4. **[자동 작업 실행 허용] (Allow Automatic Tasks in Folder)** 메뉴를 클릭하여 승인합니다.

이로써 에디터를 켤 때마다 별도 도구를 일일이 실행할 필요 없이, 가장 최신의 사무실 환경과 안전한 스킬 셋이 실시간 동기화되어 준비됩니다.

---

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
