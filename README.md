# Unity License

Activates a Unity Personal license with a Unity account when the runner has no active license. Intended to run before the build in workflows that build with an editor installed on the runner.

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

| Name           | Description                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------- |
| `email`        | Email of the Unity account to activate the license with. Used only when there is no active license |
| `password`     | Password of the Unity account to activate the license with                                         |
| `project-path` | Path to the Unity project, used to read the editor version. Defaults to the working directory      |

## Requirements and behavior

- The Unity CLI (`unity`) and the editor version the project uses must be installed on the runner. The action reads the license status and the editor location through the CLI.
- When there is an active license, the action does nothing and the account is not used.
- When there is none, the action gets a Personal seat for the account with the licensing client inside the editor. Temporary failures of the Unity license server are retried up to five times with increasing delays.
- The activated license stays on the runner. It is not activated again on every run, so an environment that creates a new runner each time uses one seat per run.
- This way of activating was verified on self-hosted macOS and Windows runners. It was not verified on Linux runners.

> The licensing client accepts the password only as a command argument. The password is visible in the process list of the runner for the few seconds of the activation, so do not use this action on a machine shared with other people. A Unity account dedicated to CI is recommended.

## License

[MIT](LICENSE)
