# Unity License

Activates a Unity Personal license on a runner when no active license is present. Intended to run before build steps on runners with a local Unity Editor installation.

## Usage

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

## Inputs

| Name           | Description                                                                                |
| -------------- | ------------------------------------------------------------------------------------------ |
| `email`        | Unity account email for license activation. Required only when no active license exists    |
| `password`     | Unity account password for license activation. Required only when no active license exists |
| `project-path` | Path to the Unity project used to resolve the Editor version. Defaults to `.`              |

## Requirements and behavior

- Requires Unity CLI (`unity`) and the Unity Editor version specified in `ProjectSettings/ProjectVersion.txt` to be installed on the runner.
- If an active license is already present, the action exits without using `email` or `password`.
- Otherwise, it locates the Editor's `Unity.Licensing.Client` and activates a Personal seat. Transient license server errors are retried up to 5 times with exponential backoff starting at 20 seconds (20s, 40s, 80s, 160s).
- Activated licenses persist on the runner and are not returned after the job. Ephemeral runners consume a seat on every run.
- Tested on self-hosted macOS and Windows runners; Linux runners are untested.

> `Unity.Licensing.Client` accepts the password only as a CLI argument, making it briefly visible in the runner's process list during activation. Avoid shared machines and use a dedicated CI Unity account.

## License

[MIT](LICENSE)
