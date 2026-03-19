import { request } from '../request'

const DATA_MANAGER_PREFIX = '/api/data-manager'

/** get task list */
export function fetchGetTaskList(params?: Api.TaskCenter.TaskSearchParams) {
  return request<Api.TaskCenter.TaskList>({
    url: `${DATA_MANAGER_PREFIX}/tasks`,
    method: 'get',
    params,
  })
}

export function fetchGetTaskDetails(id: number) {
  return request<Api.TaskCenter.Task>({
    url: `${DATA_MANAGER_PREFIX}/tasks/${id}`,
    method: 'get',
  })
}

/** get task job list */
export function fetchGetTaskJobs(params: Api.TaskCenter.JobSearchParams) {
  return request<Api.TaskCenter.JobList>({
    url: `${DATA_MANAGER_PREFIX}/tasks/${params.id}/jobs`,
    method: 'get',
    params,
  })
}

/** pick task job */
export function pickJob(jobId: number) {
  return request({
    url: `${DATA_MANAGER_PREFIX}/job-receives`,
    method: 'post',
    data: { jobId },
  })
}

/** fetch collect history */
export function fetchCollectHistory(params: Api.TaskCenter.EpisodeSearchParams) {
  return request<Api.TaskCenter.EpisodeList>({
    url: `${DATA_MANAGER_PREFIX}/episodes`,
    method: 'get',
    params,
  })
}
