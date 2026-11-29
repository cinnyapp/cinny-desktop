(function () {
  const BaseNotification = window.Notification;
  if (!BaseNotification) return;

  function WrappedNotification(title, options) {
    const inst =
      this instanceof WrappedNotification
        ? this
        : Object.create(WrappedNotification.prototype);
    const t = title != null ? String(title) : '';
    const b = options && options.body != null ? String(options.body) : '';
    inst.title = t;
    inst.body = b;
    inst.onclick = null;
    inst.onclose = null;
    inst.onerror = null;
    inst.onshow = null;
    if (t || b) {
      BaseNotification(t, b ? { body: b } : {});
    }
    return inst;
  }

  WrappedNotification.prototype.close = function () {};
  WrappedNotification.prototype.addEventListener = function () {};
  WrappedNotification.prototype.removeEventListener = function () {};
  WrappedNotification.prototype.dispatchEvent = function () {
    return false;
  };
  WrappedNotification.permission = 'granted';
  WrappedNotification.requestPermission = BaseNotification.requestPermission
    ? BaseNotification.requestPermission.bind(BaseNotification)
    : (cb) => {
        if (typeof cb === 'function') cb('granted');
        return Promise.resolve('granted');
      };
  window.Notification = WrappedNotification;

  if (navigator.permissions && navigator.permissions.query) {
    const origQuery = navigator.permissions.query.bind(navigator.permissions);
    navigator.permissions.query = (desc) => {
      if (desc && desc.name === 'notifications') {
        const state =
          window.Notification.permission === 'default'
            ? 'prompt'
            : window.Notification.permission;
        return Promise.resolve({
          state,
          onchange: null,
          addEventListener() {},
          removeEventListener() {},
          dispatchEvent() {
            return false;
          },
        });
      }
      return origQuery(desc);
    };
  }
})();
