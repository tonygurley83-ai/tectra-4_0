// FEAClient/src/FEAMain.jsx

import React, {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";

import apiClient from "./apiClient";
import ProjectSidebar from "./Projects/ProjectSidebar";
import ProjectManager from "./Projects/ProjectManager";
import eventBus from "../../src/EventBus";

function getCanvasId(canvas) {
  return (
    canvas?.id ??
    canvas?.canvas_id ??
    canvas?.canvasId ??
    null
  );
}

function getProjectId(project) {
  return (
    project?.id ??
    project?.project_id ??
    project?.projectId ??
    null
  );
}

function publishCanvasSelected(canvas, canvasId, project = null) {
  if (!canvasId) {
    return;
  }

  eventBus.publish({
    type: "CANVAS_SELECTED",
    canvasId,
    canvas: canvas ?? null,
    project: project ?? null
  });
}

function FEAMain() {
  const [user, setUser] = useState(null);
  const userRef = useRef(null);
  const [projects, setProjects] = useState([]);
  const [personalCanvases, setPersonalCanvases] = useState([]);
  const [sharedCanvases, setSharedCanvases] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [selectedCanvasId, setSelectedCanvasId] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(
    async (activeUser = userRef.current) => {
      try {
        const [projectsData, personalData, sharedData] =
          await Promise.all([
            apiClient("/auth/projects"),
            apiClient("/auth/canvases/personal"),
            apiClient("/auth/canvases/shared")
          ]);

        const projectRecords = Array.isArray(projectsData)
          ? projectsData
          : Array.isArray(projectsData?.projects)
          ? projectsData.projects
          : [];

        const validProjects = projectRecords.filter(
          (project) => Boolean(getProjectId(project))
        );

        const projectsWithCanvases = await Promise.all(
          validProjects.map(async (project) => {
            const projectId = getProjectId(project);

            try {
              const canvasesResponse = await apiClient(
                `/auth/canvases/project/${projectId}`
              );

              const canvases = Array.isArray(canvasesResponse)
                ? canvasesResponse
                : Array.isArray(canvasesResponse?.canvases)
                ? canvasesResponse.canvases
                : [];

              return {
                ...project,
                canvases
              };
            } catch (error) {
              console.error(
                `[PROJECT CANVASES ${projectId}]`,
                error
              );

              return {
                ...project,
                canvases: [],
                canvasLoadError: true
              };
            }
          })
        );

        const currentUserId =
          activeUser?.id ??
          activeUser?.userId ??
          null;

        const personalRecords = Array.isArray(personalData)
          ? personalData
          : Array.isArray(personalData?.canvases)
          ? personalData.canvases
          : [];

        const sharedRecords = Array.isArray(sharedData)
          ? sharedData
          : Array.isArray(sharedData?.canvases)
          ? sharedData.canvases
          : [];

        const strictPersonal = personalRecords.filter(
          (canvas) => {
            const hasProject = Boolean(
              canvas.project_id ?? canvas.projectId
            );

            const ownerId =
              canvas.owner_id ??
              canvas.ownerId ??
              canvas.user_id ??
              canvas.userId ??
              null;

            return (
              !hasProject &&
              (!currentUserId ||
                String(ownerId) === String(currentUserId))
            );
          }
        );

        const strictShared = sharedRecords.filter(
          (canvas) => {
            const ownerId =
              canvas.owner_id ??
              canvas.ownerId ??
              canvas.user_id ??
              canvas.userId ??
              null;

            return (
              !currentUserId ||
              String(ownerId) !== String(currentUserId)
            );
          }
        );

        setProjects(projectsWithCanvases);
        setPersonalCanvases(strictPersonal);
        setSharedCanvases(strictShared);

        setSelectedProjectId((currentProjectId) => {
          const selectedStillExists = projectsWithCanvases.some(
            (project) =>
              String(getProjectId(project)) ===
              String(currentProjectId)
          );

          if (selectedStillExists) {
            return currentProjectId;
          }

          return getProjectId(projectsWithCanvases[0]) ?? null;
        });
      } catch (error) {
        console.error("[REFRESH]", error);
      }
    },
    []
  );

  useEffect(() => {
    let mounted = true;

    async function initialize() {
      try {
        setLoading(true);

        const currentUser = await apiClient("/auth/me");

        if (!mounted) {
          return;
        }

        userRef.current = currentUser;
        setUser(currentUser);
        localStorage.setItem("user", JSON.stringify(currentUser));

        /*
         * Do not hold the entire workspace behind the project/canvas
         * refresh. If one of those endpoints is slow or unavailable,
         * the sidebar still renders and the request can finish later.
         */
        setLoading(false);

        refreshSession(currentUser).catch((error) => {
          console.error("[SESSION REFRESH]", error);
        });
      } catch (error) {
        console.error("[SESSION INIT]", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    initialize();

    return () => {
      mounted = false;
    };
  }, [refreshSession]);

  useEffect(() => {
    const unsubscribe = eventBus.subscribe(
      "CANVAS_LOADED",
      (message) => {
        const loadedCanvasId =
          message?.canvasId ?? getCanvasId(message?.canvas);

        if (loadedCanvasId) {
          setSelectedCanvasId(loadedCanvasId);
        }
      }
    );

    return unsubscribe;
  }, []);

  async function createProject() {
    const name = window.prompt("Project name:");

    if (!name?.trim()) {
      return;
    }

    try {
      const project = await apiClient("/auth/projects", {
        method: "POST",
        body: JSON.stringify({ name: name.trim() })
      });

      const projectId = getProjectId(project);
      await refreshSession();

      if (projectId) {
        setSelectedProjectId(projectId);
      }
    } catch (error) {
      console.error("Project Create Failed", error);
      window.alert("Unable to create the project.");
    }
  }

  async function renameProject(project, currentName) {
    const projectId = getProjectId(project);

    if (!projectId) {
      return;
    }

    const name = window.prompt(
      "Project name:",
      currentName || project?.name || ""
    );

    if (!name?.trim()) {
      return;
    }

    try {
      await apiClient(`/auth/projects/${projectId}`, {
        method: "PUT",
        body: JSON.stringify({ name: name.trim() })
      });

      await refreshSession();
    } catch (error) {
      console.error("Project Rename Failed", error);
      window.alert("Unable to rename the project.");
    }
  }

  async function deleteProject(project) {
    const projectId = getProjectId(project);

    if (
      !projectId ||
      !window.confirm(
        `Delete project "${project?.name || "this project"}"?`
      )
    ) {
      return;
    }

    try {
      await apiClient(`/auth/projects/${projectId}`, {
        method: "DELETE"
      });

      if (String(selectedProjectId) === String(projectId)) {
        setSelectedProjectId(null);
        setSelectedCanvasId(null);
      }

      await refreshSession();
    } catch (error) {
      console.error("Project Delete Failed", error);
      window.alert("Unable to delete the project.");
    }
  }

  async function createCanvas(target) {
    const name = window.prompt("Canvas name:");

    if (!name?.trim()) {
      return;
    }

    const projectId =
      typeof target === "object"
        ? getProjectId(target)
        : null;

    const scope = target === "__shared__" ? "shared" : "personal";

    try {
      const canvas = await apiClient("/auth/canvases", {
        method: "POST",
        body: JSON.stringify({
          projectId,
          name: name.trim(),
          canvasData: {},
          scope
        })
      });

      const canvasId = getCanvasId(canvas);
      await refreshSession();

      if (projectId) {
        setSelectedProjectId(projectId);
      }

      if (canvasId) {
        setSelectedCanvasId(canvasId);
        publishCanvasSelected(canvas, canvasId, target);
      }
    } catch (error) {
      console.error("Canvas Create Failed", error);
      window.alert("Unable to create the canvas.");
    }
  }

  async function renameCanvas(canvas, currentName) {
    const canvasId = getCanvasId(canvas);

    if (!canvasId) {
      return;
    }

    const name = window.prompt(
      "Canvas name:",
      currentName || canvas?.name || ""
    );

    if (!name?.trim()) {
      return;
    }

    try {
      await apiClient(`/auth/canvases/${canvasId}`, {
        method: "PUT",
        body: JSON.stringify({
          name: name.trim(),
          canvasData: canvas?.canvasData ?? canvas?.canvas_data ?? {}
        })
      });

      await refreshSession();

      if (String(selectedCanvasId) === String(canvasId)) {
        eventBus.publish({
          type: "CANVAS_RELOAD_REQUEST",
          canvasId
        });
      }
    } catch (error) {
      console.error("Canvas Rename Failed", error);
      window.alert("Unable to rename the canvas.");
    }
  }

  async function deleteCanvas(canvasTarget) {
    const canvasId =
      typeof canvasTarget === "object"
        ? getCanvasId(canvasTarget)
        : canvasTarget;

    const canvasName =
      typeof canvasTarget === "object"
        ? canvasTarget?.name
        : "this canvas";

    if (!canvasId || !window.confirm(`Delete "${canvasName}"?`)) {
      return;
    }

    try {
      await apiClient(`/auth/canvases/${canvasId}`, {
        method: "DELETE"
      });

      if (String(selectedCanvasId) === String(canvasId)) {
        setSelectedCanvasId(null);

        eventBus.publish({
          type: "CANVAS_SELECTED",
          canvasId: null,
          canvas: null
        });
      }

      await refreshSession();
    } catch (error) {
      console.error("Canvas Delete Failed", error);
      window.alert("Unable to delete the canvas.");
    }
  }

  function handleProjectSelected(project) {
    const projectId = getProjectId(project);
    const firstCanvas = project?.canvases?.[0] ?? null;
    const firstCanvasId = getCanvasId(firstCanvas);

    setSelectedProjectId(projectId);
    setSelectedCanvasId(firstCanvasId);

    eventBus.publish({
      type: "PROJECT_CHANGED",
      project: {
        ...project,
        activeCanvasId: firstCanvasId,
        active_canvas_id: firstCanvasId
      }
    });

    if (firstCanvasId) {
      publishCanvasSelected(firstCanvas, firstCanvasId, project);
    }
  }

  function handleProjectCanvasSelected(canvas) {
    const canvasId = getCanvasId(canvas);
    const project = projects.find(
      (item) =>
        String(getProjectId(item)) === String(selectedProjectId)
    );

    setSelectedCanvasId(canvasId);
    publishCanvasSelected(canvas, canvasId, project ?? null);
  }

  function handlePersonalCanvasSelected(canvas) {
    const canvasId = getCanvasId(canvas);

    setSelectedProjectId(null);
    setSelectedCanvasId(canvasId);
    publishCanvasSelected(canvas, canvasId, null);
  }

  function handleSharedCanvasSelected(canvas) {
    const canvasId = getCanvasId(canvas);

    setSelectedProjectId(null);
    setSelectedCanvasId(canvasId);
    publishCanvasSelected(canvas, canvasId, null);
  }

  if (loading) {
    return <div style={{ padding: 20 }}>Loading workspace...</div>;
  }

  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        overflow: "hidden"
      }}
    >
      <div
        style={{
          width: 280,
          flexShrink: 0,
          borderRight: "1px solid #e2e8f0",
          overflow: "auto"
        }}
      >
        <ProjectSidebar
          user={user}
          projects={projects}
          personalCanvases={personalCanvases}
          sharedCanvases={sharedCanvases}
          selectedProjectId={selectedProjectId}
          activeCanvasId={selectedCanvasId}
          onProjectSelected={handleProjectSelected}
          onProjectCanvasSelected={handleProjectCanvasSelected}
          onPersonalCanvasSelected={handlePersonalCanvasSelected}
          onSharedCanvasSelected={handleSharedCanvasSelected}
          onCreateProject={createProject}
          onRenameProject={renameProject}
          onDeleteProject={deleteProject}
          onCreateCanvas={createCanvas}
          onRenameCanvas={renameCanvas}
          onDeleteCanvas={deleteCanvas}
        />
      </div>

      <div
        style={{
          flex: 1,
          overflow: "hidden"
        }}
      >
        <ProjectManager
          projectId={selectedProjectId}
          activeCanvasId={selectedCanvasId}
          user={user}
        />
      </div>
    </div>
  );
}

export default FEAMain;
