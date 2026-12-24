# Unity License

러너에 Unity 라이선스가 없으면 Unity 계정으로 Personal 라이선스를 활성화합니다. 러너에 설치된 에디터로 직접 빌드하는 워크플로에서, 빌드 앞에 두고 씁니다.

## 사용법

```yaml
build:
  runs-on: [self-hosted, macos]
  steps:
    - uses: actions/checkout@v7

    - uses: Unity-Technologies/setup-unity-cli@v1

    - uses: rhysomo/unity-license@v1
      with:
        email: ${{ secrets.UNITY_EMAIL }}
        password: ${{ secrets.UNITY_PASSWORD }}

    - run: unity build --target StandaloneOSX --output build/Game.app
```

## 입력값

| 이름           | 설명                                                                      |
| -------------- | ------------------------------------------------------------------------- |
| `email`        | 라이선스를 활성화할 Unity 계정의 이메일. 라이선스가 없을 때만 씁니다      |
| `password`     | 라이선스를 활성화할 Unity 계정의 비밀번호                                 |
| `project-path` | Unity 프로젝트 경로. 기본값은 작업 폴더이며, 에디터 버전을 읽는 데 씁니다 |

## 요구 사항 및 동작

- Unity CLI(`unity`)와 프로젝트가 쓰는 버전의 에디터가 러너에 설치되어 있어야 합니다. 액션은 CLI로 라이선스 상태와 에디터 위치를 읽습니다.
- 활성 라이선스가 있으면 아무 일도 하지 않습니다. 계정 정보도 쓰이지 않습니다.
- 라이선스가 없으면 에디터에 들어 있는 라이선싱 클라이언트로 계정의 Personal 좌석을 받아 옵니다. Unity 라이선스 서버의 일시적 오류는 간격을 늘려 가며 다섯 번까지 다시 시도합니다.
- 받아 온 라이선스는 러너에 남습니다. 실행할 때마다 새로 받는 방식이 아니므로, 러너가 매번 새로 만들어지는 환경에서는 실행마다 좌석을 하나씩 씁니다.
- 이 활성화 방식은 macOS와 Windows의 자체 호스트 러너에서 확인했습니다. Linux 러너에서는 확인하지 않았습니다.

> 라이선싱 클라이언트는 비밀번호를 명령 인자로만 받습니다. 활성화하는 몇 초 동안 러너의 프로세스 목록에 비밀번호가 보이므로, 다른 사람과 함께 쓰는 머신에서는 쓰지 마세요. Unity 계정은 CI 전용으로 따로 만들기를 권장합니다.

## 라이선스

[MIT](LICENSE)
