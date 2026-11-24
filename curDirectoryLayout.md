~/programming/feaclient_server $ tree -I node_modules
.
├── Directory.md
├── FEAClient
│   ├── Helpers
│   │   └── ElementTriangulation.js
│   ├── LayerPanel.md
│   ├── README.md
│   ├── android
│   │   ├── app
│   │   │   ├── build
│   │   │   ├── build.gradle
│   │   │   ├── proguard-rules.pro
│   │   │   └── src
│   │   │       ├── androidTest
│   │   │       │   └── java
│   │   │       │       └── com
│   │   │       │           └── getcapacitor
│   │   │       │               └── myapp
│   │   │       │                   └── ExampleInstrumentedTest.java
│   │   │       ├── main
│   │   │       │   ├── AndroidManifest.xml
│   │   │       │   ├── java
│   │   │       │   │   └── com
│   │   │       │   │       └── empselectronics
│   │   │       │   │           └── app
│   │   │       │   │               └── MainActivity.java
│   │   │       │   └── res
│   │   │       │       ├── drawable
│   │   │       │       │   ├── ic_launcher_background.xml
│   │   │       │       │   └── splash.png
│   │   │       │       ├── drawable-land-hdpi
│   │   │       │       │   └── splash.png
│   │   │       │       ├── drawable-land-mdpi
│   │   │       │       │   └── splash.png
│   │   │       │       ├── drawable-land-xhdpi
│   │   │       │       │   └── splash.png
│   │   │       │       ├── drawable-land-xxhdpi
│   │   │       │       │   └── splash.png
│   │   │       │       ├── drawable-land-xxxhdpi
│   │   │       │       │   └── splash.png
│   │   │       │       ├── drawable-port-hdpi
│   │   │       │       │   └── splash.png
│   │   │       │       ├── drawable-port-mdpi
│   │   │       │       │   └── splash.png
│   │   │       │       ├── drawable-port-xhdpi
│   │   │       │       │   └── splash.png
│   │   │       │       ├── drawable-port-xxhdpi
│   │   │       │       │   └── splash.png
│   │   │       │       ├── drawable-port-xxxhdpi
│   │   │       │       │   └── splash.png
│   │   │       │       ├── drawable-v24
│   │   │       │       │   └── ic_launcher_foreground.xml
│   │   │       │       ├── layout
│   │   │       │       │   └── activity_main.xml
│   │   │       │       ├── mipmap-anydpi-v26
│   │   │       │       │   ├── ic_launcher.xml
│   │   │       │       │   └── ic_launcher_round.xml
│   │   │       │       ├── mipmap-hdpi
│   │   │       │       │   ├── ic_launcher.png
│   │   │       │       │   ├── ic_launcher_foreground.png
│   │   │       │       │   └── ic_launcher_round.png
│   │   │       │       ├── mipmap-mdpi
│   │   │       │       │   ├── ic_launcher.png
│   │   │       │       │   ├── ic_launcher_foreground.png
│   │   │       │       │   └── ic_launcher_round.png
│   │   │       │       ├── mipmap-xhdpi
│   │   │       │       │   ├── ic_launcher.png
│   │   │       │       │   ├── ic_launcher_foreground.png
│   │   │       │       │   └── ic_launcher_round.png
│   │   │       │       ├── mipmap-xxhdpi
│   │   │       │       │   ├── ic_launcher.png
│   │   │       │       │   ├── ic_launcher_foreground.png
│   │   │       │       │   └── ic_launcher_round.png
│   │   │       │       ├── mipmap-xxxhdpi
│   │   │       │       │   ├── ic_launcher.png
│   │   │       │       │   ├── ic_launcher_foreground.png
│   │   │       │       │   └── ic_launcher_round.png
│   │   │       │       ├── values
│   │   │       │       │   ├── ic_launcher_background.xml
│   │   │       │       │   ├── strings.xml
│   │   │       │       │   └── styles.xml
│   │   │       │       └── xml
│   │   │       │           └── file_paths.xml
│   │   │       └── test
│   │   │           └── java
│   │   │               └── com
│   │   │                   └── getcapacitor
│   │   │                       └── myapp
│   │   │                           └── ExampleUnitTest.java
│   │   ├── build.gradle
│   │   ├── gradle
│   │   │   └── wrapper
│   │   │       ├── gradle-wrapper.jar
│   │   │       └── gradle-wrapper.properties
│   │   ├── gradle.properties
│   │   ├── gradlew
│   │   ├── gradlew.bat
│   │   ├── settings.gradle
│   │   └── variables.gradle
│   ├── capacitor.config.json
│   ├── dist
│   │   ├── bundle.js
│   │   └── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── package.json.bak
│   ├── server.js.bak
│   ├── spck.config.json
│   ├── src
│   │   ├── Canvas
│   │   │   ├── Canvas.js
│   │   │   ├── Canvas.js.bak
│   │   │   ├── CanvasEditor.css
│   │   │   ├── CanvasEditor.jsx
│   │   │   ├── CanvasElements.jsx
│   │   │   ├── CanvasHoleSheet.js
│   │   │   ├── CircleTool.js
│   │   │   ├── Layer.js
│   │   │   ├── LineTool.js
│   │   │   ├── NoteTool.js
│   │   │   ├── RectangleTool.js
│   │   │   ├── Renderers
│   │   │   │   ├── CircleRender.jsx
│   │   │   │   ├── LineRender.jsx
│   │   │   │   ├── MeshRenderer.js
│   │   │   │   ├── NoteRenderer.jsx
│   │   │   │   ├── PolygonRenderer.jsx
│   │   │   │   └── RectRenderer.jsx
│   │   │   ├── SampleCanvas.json
│   │   │   ├── SelectionBox.js
│   │   │   ├── SelectionManager.js
│   │   │   ├── SnapManager.js
│   │   │   ├── Stage.js
│   │   │   ├── Tools
│   │   │   ├── TransformerOverlay.jsx
│   │   │   ├── models
│   │   │   │   ├── Annotation.js
│   │   │   │   ├── Element.js
│   │   │   │   ├── Mesh.js
│   │   │   │   ├── Node.js
│   │   │   │   ├── Polygon.js
│   │   │   │   └── TextLabel.js
│   │   │   ├── registry
│   │   │   │   ├── StageRegistry.js
│   │   │   │   └── registerStages.js
│   │   │   └── stages
│   │   │       ├── AnnotationStage.js
│   │   │       ├── GeometryStage.js
│   │   │       ├── MeshStage.js
│   │   │       ├── RenderStage.js
│   │   │       └── TextStage.js
│   │   ├── CanvasEditor.Live.jsx
│   │   ├── CanvasEditor.MAX.jsx
│   │   ├── CanvasEditor.js.bak
│   │   ├── CanvasEditor.jsx
│   │   ├── CanvasEditor.jsx.bak
│   │   ├── CanvasEditor.jsx.bak1
│   │   ├── CanvasRenderEngine.js
│   │   ├── CanvasRenderEngine.js.bak1
│   │   ├── CanvasRenderEngine.js.bak2
│   │   ├── CanvasRenderer.jsx
│   │   ├── CanvasToolbar.Live.jsx
│   │   ├── CanvasToolbar.jsx
│   │   ├── CanvasToolbarOne.jsx
│   │   ├── CanvasToolbarThree.jsx
│   │   ├── CanvasToolbarTwo.jsx
│   │   ├── FEAMain.jsx
│   │   ├── FEAMain.jsx.Template.bak
│   │   ├── FEAMain.jsx.WORKING.PROJ.jsx
│   │   ├── FEAMain.jsx.WORKING100.bak
│   │   ├── FEAMain.jsx.bak1
│   │   ├── FEASolver.jsx
│   │   ├── LayersPanel.jsx
│   │   ├── Projects
│   │   │   ├── ProjectManager.jsx
│   │   │   ├── ProjectManager.jsx.WORKING.bak
│   │   │   ├── ProjectManager.jsx.bak
│   │   │   ├── ProjectManager.jsx.bak1
│   │   │   ├── ProjectManager.jsx.sample
│   │   │   ├── ProjectSidebar.Broken.Naming.bak
│   │   │   ├── ProjectSidebar.Template.bak
│   │   │   ├── ProjectSidebar.jsx
│   │   │   ├── ProjectSidebar.jsx.WORKING.PROJ
│   │   │   ├── ProjectSidebar.jsx.bak
│   │   │   ├── ProjectSidebar.jsx.broken-copy.bak
│   │   │   └── sample.json
│   │   ├── PropertiesPanel.jsx
│   │   ├── ServerManager.jsx
│   │   ├── ServerManager.jsx.Main.bak
│   │   ├── SolverTools
│   │   ├── UnifiedToolbar.css
│   │   ├── UnifiedToolbar.jsx
│   │   └── index.jsx
│   └── webpack.config.js
├── FEAClientApiService
│   ├── Helpers
│   │   └── ElementTriangulation.js
│   ├── README.md
│   ├── api-server.js
│   ├── auth
│   │   ├── auth-server.js
│   │   ├── auth-server.js.
│   │   ├── google.js
│   │   ├── google.js.bak
│   │   ├── google.js.sample.bak
│   │   ├── microsoft.js
│   │   └── passport.js
│   ├── auth.js.bak
│   ├── callbacks
│   ├── cfg
│   │   └── jwt.js
│   ├── dist
│   │   └── index.html
│   ├── ecosystem.config.js
│   ├── find_identity.sql
│   ├── find_user_by_email.sql
│   ├── find_user_by_identity_hash.sql
│   ├── logs
│   │   ├── auth-error.log
│   │   ├── auth-out.log
│   │   ├── postgres-error.log
│   │   └── postgres-out.log
│   ├── middleware
│   │   ├── permissions.js
│   │   └── requireAuth.js
│   ├── package-lock.json
│   ├── package.json
│   ├── repositories
│   │   ├── CanvasRepository.js
│   │   ├── CanvasRepository.js.bak
│   │   ├── CanvasRepository.js.bak1
│   │   ├── ProjectRepository.js
│   │   ├── ProjectRepository.js.bak
│   │   ├── SharedCanvasRepository.js
│   │   ├── SolverRepository.js
│   │   ├── UserRepository.js
│   │   └── UserRepository.js.bak
│   ├── routes
│   │   ├── auth.js
│   │   ├── auth.js.
│   │   ├── auth.js.bak
│   │   ├── canvases.js
│   │   ├── canvases.js.sample.bak
│   │   ├── projects.js
│   │   ├── sharedCanvases.js
│   │   ├── users.create.js.bak
│   │   └── users.js.bak
│   ├── server
│   │   ├── backup.sql
│   │   ├── egg
│   │   │   ├── postgres.js
│   │   │   └── postgres.sql
│   │   ├── final_fixed_migration.sql
│   │   ├── fixedMigration_09-16-2026.sql
│   │   ├── fixed_script.sql
│   │   ├── master.sql
│   │   ├── masterMigration
│   │   │   ├── functionOverride.sql
│   │   │   ├── masterCombine.file
│   │   │   ├── startHere.sql
│   │   │   ├── tables_and_procedures-08-27-2026.sql
│   │   │   ├── tables_and_procedures-08-28-2026.sql
│   │   │   ├── tables_and_procedures-09-21-2026.sql
│   │   │   ├── tables_and_procedures.sql
│   │   │   ├── tables_and_procedures_08-23-2026.sql
│   │   │   ├── tables_and_procedures_08-24-2026.sql
│   │   │   ├── tables_and_procedures_08-25-2026.sql
│   │   │   ├── tables_and_procedures_08-26-2026.sql
│   │   │   ├── tables_and_procedures_09-12-2026.sql
│   │   │   └── tables_and_procedures_09-17-2026.sql
│   │   ├── migrations
│   │   │   ├── FEA02_PATCH.SQL
│   │   │   ├── permissions.sql
│   │   │   ├── table-canvas_share_links_create.sql
│   │   │   ├── table-canvas_shares_create.sql
│   │   │   ├── table-canvas_versions_create.sql
│   │   │   ├── table-canvases_create.sql
│   │   │   ├── table-project_canvases_create.sql
│   │   │   ├── table-project_members_create.sql
│   │   │   ├── table-projects_create.sql
│   │   │   ├── table-stages-layers_create_alter.sql
│   │   │   ├── table-user_identities_create.sql
│   │   │   ├── table-user_profiles_create.sql
│   │   │   ├── table-users_create.sql
│   │   │   └── testProjectNoProjectCanvases.sql
│   │   ├── postgres.sh
│   │   ├── procedures
│   │   │   ├── admin-or-shared_get_canvas_projects.sql
│   │   │   ├── create_canvas.sql
│   │   │   ├── create_canvas_version.sql
│   │   │   ├── create_project.sql
│   │   │   ├── create_project.sql.bak
│   │   │   ├── create_user.sql
│   │   │   ├── create_user_identity.sql
│   │   │   ├── delete_canvas.sql
│   │   │   ├── delete_project.sql
│   │   │   ├── find_identity.sql
│   │   │   ├── find_identity.sql.bak
│   │   │   ├── find_personal_canvases.sql
│   │   │   ├── find_project_canvases.sql
│   │   │   ├── find_shared_canvases.sql
│   │   │   ├── find_user_by_email.sql
│   │   │   ├── find_user_by_id.sql
│   │   │   ├── find_user_by_identity_hash.sql
│   │   │   ├── get_canvas.sql
│   │   │   ├── get_project.sql
│   │   │   ├── get_project_canvases.sql
│   │   │   ├── get_projects.sql
│   │   │   ├── get_shared_canvases.sql
│   │   │   ├── share_canvas.sql
│   │   │   ├── trigger-updated_at.sql
│   │   │   ├── unshare_canvas.sql
│   │   │   ├── update_last_login.sql
│   │   │   ├── update_project.sql
│   │   │   ├── view_admin_project_canvases.sql
│   │   │   └── view_canvas_current_version.sql
│   │   ├── runonce.md
│   │   └── setup
│   │       └── setup.conf
│   ├── server.js
│   ├── services
│   │   ├── AuthService.js
│   │   ├── AuthService.js.bak
│   │   ├── AuthService.js.latest.bak
│   │   ├── CanvasService.js
│   │   ├── CanvasService.js.bak
│   │   ├── CanvasService.js.bak1
│   │   ├── ProjectService.js
│   │   ├── ProjectService.js.bak
│   │   ├── SharedCanvasService.js
│   │   ├── SolverService.js
│   │   └── apiClient.js
│   ├── spck.config.json
│   ├── testData
│   │   ├── canvases.js
│   │   ├── projects.js
│   │   └── users.js
│   ├── users.js
│   ├── users.js.success
│   └── webpack.old.config.js
├── FEAClientApiService.zip
├── FEAClient_Base.zip
├── FEADataService.zip
├── FileSystem.md
├── FileSystem.v1.md
├── FileSystem.v2.md
├── README.md
├── TODO.txt
├── android
│   ├── app
│   │   ├── build
│   │   ├── build.gradle
│   │   ├── capacitor.build.gradle
│   │   ├── proguard-rules.pro
│   │   └── src
│   │       ├── androidTest
│   │       │   └── java
│   │       │       └── com
│   │       │           └── getcapacitor
│   │       │               └── myapp
│   │       │                   └── ExampleInstrumentedTest.java
│   │       ├── main
│   │       │   ├── AndroidManifest.xml
│   │       │   ├── assets
│   │       │   │   ├── capacitor.config.json
│   │       │   │   ├── capacitor.plugins.json
│   │       │   │   └── public
│   │       │   │       ├── bundle.js
│   │       │   │       ├── cordova.js
│   │       │   │       ├── cordova_plugins.js
│   │       │   │       └── index.html
│   │       │   ├── java
│   │       │   │   └── com
│   │       │   │       └── emps
│   │       │   │           └── feaclient
│   │       │   │               └── MainActivity.java
│   │       │   └── res
│   │       │       ├── drawable
│   │       │       │   ├── ic_launcher_background.xml
│   │       │       │   └── splash.png
│   │       │       ├── drawable-land-hdpi
│   │       │       │   └── splash.png
│   │       │       ├── drawable-land-mdpi
│   │       │       │   └── splash.png
│   │       │       ├── drawable-land-xhdpi
│   │       │       │   └── splash.png
│   │       │       ├── drawable-land-xxhdpi
│   │       │       │   └── splash.png
│   │       │       ├── drawable-land-xxxhdpi
│   │       │       │   └── splash.png
│   │       │       ├── drawable-port-hdpi
│   │       │       │   └── splash.png
│   │       │       ├── drawable-port-mdpi
│   │       │       │   └── splash.png
│   │       │       ├── drawable-port-xhdpi
│   │       │       │   └── splash.png
│   │       │       ├── drawable-port-xxhdpi
│   │       │       │   └── splash.png
│   │       │       ├── drawable-port-xxxhdpi
│   │       │       │   └── splash.png
│   │       │       ├── drawable-v24
│   │       │       │   └── ic_launcher_foreground.xml
│   │       │       ├── layout
│   │       │       │   └── activity_main.xml
│   │       │       ├── mipmap-anydpi-v26
│   │       │       │   ├── ic_launcher.xml
│   │       │       │   └── ic_launcher_round.xml
│   │       │       ├── mipmap-hdpi
│   │       │       │   ├── ic_launcher.png
│   │       │       │   ├── ic_launcher_foreground.png
│   │       │       │   └── ic_launcher_round.png
│   │       │       ├── mipmap-mdpi
│   │       │       │   ├── ic_launcher.png
│   │       │       │   ├── ic_launcher_foreground.png
│   │       │       │   └── ic_launcher_round.png
│   │       │       ├── mipmap-xhdpi
│   │       │       │   ├── ic_launcher.png
│   │       │       │   ├── ic_launcher_foreground.png
│   │       │       │   └── ic_launcher_round.png
│   │       │       ├── mipmap-xxhdpi
│   │       │       │   ├── ic_launcher.png
│   │       │       │   ├── ic_launcher_foreground.png
│   │       │       │   └── ic_launcher_round.png
│   │       │       ├── mipmap-xxxhdpi
│   │       │       │   ├── ic_launcher.png
│   │       │       │   ├── ic_launcher_foreground.png
│   │       │       │   └── ic_launcher_round.png
│   │       │       ├── values
│   │       │       │   ├── ic_launcher_background.xml
│   │       │       │   ├── strings.xml
│   │       │       │   └── styles.xml
│   │       │       └── xml
│   │       │           ├── config.xml
│   │       │           └── file_paths.xml
│   │       └── test
│   │           └── java
│   │               └── com
│   │                   └── getcapacitor
│   │                       └── myapp
│   │                           └── ExampleUnitTest.java
│   ├── build.gradle
│   ├── capacitor-cordova-android-plugins
│   │   ├── build.gradle
│   │   ├── cordova.variables.gradle
│   │   └── src
│   │       └── main
│   │           ├── AndroidManifest.xml
│   │           ├── java
│   │           └── res
│   ├── capacitor.settings.gradle
│   ├── gradle
│   │   └── wrapper
│   │       ├── gradle-wrapper.jar
│   │       └── gradle-wrapper.properties
│   ├── gradle.properties
│   ├── gradlew
│   ├── gradlew.bat
│   ├── settings.gradle
│   └── variables.gradle
├── assets
│   ├── favicon.svg
│   ├── tectera-banner.svg
│   └── tectera-logo.svg
├── backup_fea_3.0.zip
├── capacitor.config.json
├── concurrently.json
├── dist
│   ├── Helpers
│   │   └── ElementTriangulation.js
│   ├── index.html
│   └── jobs
├── ecosystem.config.js
├── export
├── lib
├── logs
│   ├── frontend-error.log
│   └── frontend-out.log
├── package-lock.json
├── package.json
├── package.json.bak
├── package.json.save
├── public
│   └── index.html
├── purpose.md
├── spck.config.json
├── src
│   ├── AuthManager.js.sample
│   ├── ButtonGoogleLogin.jsx
│   ├── CanvasManager.jsx.bak
│   ├── CanvasManager.jsx.bak1
│   ├── CanvasManager.jsx.bak2
│   ├── CanvasManager.jsx.bak3
│   ├── CanvasManager.jsx.full
│   ├── CanvasManager.jsx.full.bak
│   ├── CanvasTooler.jsx
│   ├── ClipboardManager.js
│   ├── DefaultProject.js
│   ├── EventBus.js
│   ├── FEAMain.jsx
│   ├── FEAMain.jsx.
│   ├── FEAMain.jsx.before-active-canvas-fix.bak
│   ├── HistoryManager.js
│   ├── LoginPage.jsx
│   ├── LoginSuccess.jsx
│   ├── MasterManager.jsx
│   ├── MasterManager.jsx.bak
│   ├── MasterManager.jsx.fullzero.bak
│   ├── NullCanvas.js
│   ├── NullProject.js
│   ├── PropertiesManager.jsx
│   ├── components
│   │   ├── CanvasManager.jsx
│   │   └── UnifiedToolbar.jsx
│   ├── data
│   │   ├── defaultLayers.js
│   │   └── defaultMaterials.js
│   ├── grid
│   │   ├── NodeMesh.jsx
│   │   ├── TruncatedOctaGrid.jsx
│   │   ├── chunkManager.jsx
│   │   ├── lodLevels.jsx
│   │   ├── nodeGenerator.jsx
│   │   ├── snapManager.jsx
│   │   ├── truncatedOctaGeometry.jsx
│   │   └── useVisibleNodes.jsx
│   ├── index.erudatest.js
│   ├── index.js
│   ├── index.js.hotswap2
│   ├── properties
│   │   ├── LayerSelector.jsx
│   │   └── MaterialSelector.jsx
│   ├── shared
│   │   └── ButtonGoogleLogin.jsx
│   ├── store
│   │   ├── LayerStore.jsx
│   │   └── materialStore.jsx
│   ├── tree-traversal.js
│   └── types
│       ├── Layer.js
│       ├── Material.js
│       └── SceneObject.js
├── tree-traversal.md
└── webpack.config.js

140 directories, 403 files
